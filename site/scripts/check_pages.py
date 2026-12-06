#!/usr/bin/env python3
"""Structure checks over the built pages in out/ (all 16 pages in content/pages.json).

(a) no href="#" and no href="";
(b) every internal link resolves: a page address (with closing slash, and a #fragment only if
    that id exists on the target page) or a file under out/;
(c) booking links: every a[data-booking] equals content/booking-links.json[page].url; the
    count per page equals the designed page's `a.button` with href="#" plus 1 (mobile menu);
    the JSON agrees with docs/concept/2026-12-07_booking-links.md;
(d) ask-your-AI prompts: the 4 carriers decode to one text that holds the page's final
    address exactly once and none of the 8 draft addresses;
(e) an "Analytics settings" control is a <button>;
(f) no "Resources" link in nav, header or footer.

Mapping of the booking table's page files to page ids: the table names the designed files of
the page list (content/pages.json designFile), with two exceptions: `home.html` is the
`index.html` page (id home) and `01-inbound-application-screening.html` is
`01-application-screening.html` (id application-screening). The table has no row for the
imprint and privacy pages; they use the general discovery link.
"""
import json
import os
import re
import sys
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote

ROOT = Path(__file__).resolve().parents[1]
# PAL_CHECK_OUT points the script at another build folder (used to self-test the script).
OUT = Path(os.environ.get("PAL_CHECK_OUT", ROOT / "out"))
DOCS = ROOT.parent / "docs" / "concept"
DESIGN = DOCS / "design"
BOOKING_JSON = ROOT / "content" / "booking-links.json"
BOOKING_DOC = DOCS / "2026-12-07_booking-links.md"
ADDRESS_DOC = DOCS / "2026-12-07_page-addresses.md"
SITE = "https://practical-ai-leadership.com"
GENERAL_LINK = "https://calendar.app.google/UTkWQ9PTNfo4yAY28"
TABLE_FILE_ALIASES = {
    "home.html": "index.html",
    "01-inbound-application-screening.html": "01-application-screening.html",
}
VOID = {
    "area", "base", "br", "col", "embed", "hr", "img", "input", "link",
    "meta", "param", "source", "track", "wbr",
}
SKIP_TEXT = {"script", "style", "template"}
IMPLICIT_CLOSE = {"p", "li", "dt", "dd", "tr", "td", "th", "option"}

failures = []


def fail(page_id, message):
    failures.append(f"{page_id}: {message}")


class Node:
    def __init__(self, tag, attrs, parent):
        self.tag = tag
        self.attrs = {name: (value or "") for name, value in attrs}
        self.parent = parent
        self.children = []
        self.parts = []  # text pieces in order

    def text(self):
        out = []
        for part in self.parts:
            out.append(part.text() if isinstance(part, Node) else part)
        return "".join(out) if self.tag not in SKIP_TEXT else ""

    def norm_text(self):
        return " ".join(self.text().split())

    def walk(self):
        yield self
        for child in self.children:
            yield from child.walk()

    def ancestors(self):
        node = self.parent
        while node:
            yield node
            node = node.parent


class Tree(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.root = Node("#root", [], None)
        self.cur = self.root

    def handle_starttag(self, tag, attrs):
        if tag in IMPLICIT_CLOSE:
            node = self.cur
            while node.parent and node.tag != tag and node.tag in (
                "b", "i", "em", "strong", "span", "a"
            ):
                node = node.parent
            if node.tag == tag and node.parent:
                self.cur = node.parent
        node = Node(tag, attrs, self.cur)
        self.cur.children.append(node)
        self.cur.parts.append(node)
        if tag not in VOID:
            self.cur = node

    def handle_startendtag(self, tag, attrs):
        self.handle_starttag(tag, attrs)
        if tag not in VOID:
            self.handle_endtag(tag)

    def handle_endtag(self, tag):
        if tag in VOID:
            return
        node = self.cur
        while node.parent and node.tag != tag:
            node = node.parent
        if node.parent and node.tag == tag:
            self.cur = node.parent

    def handle_data(self, data):
        self.cur.parts.append(data)


def parse(path):
    tree = Tree()
    tree.feed(path.read_text(encoding="utf-8"))
    tree.close()
    return tree.root


def entry_for(booking, page):
    """Find a page's entry: by `pageId` field, by page id key, or by address-slug key."""
    for key, entry in booking.items():
        if not key.startswith("_") and isinstance(entry, dict) and entry.get("pageId") == page["id"]:
            return entry
    slug = page["address"].strip("/").split("/")[-1]
    for key in (page["id"], slug):
        if isinstance(booking.get(key), dict):
            return booking[key]
    return None


def built_file(address):
    return OUT / address.strip("/") / "index.html"


def main():
    pages = json.loads((ROOT / "content" / "pages.json").read_text())["pages"]
    by_address = {page["address"]: page for page in pages}
    if not BOOKING_JSON.is_file():
        print(
            "FAIL content/booking-links.json does not exist yet "
            "(the page builder creates it: page id -> {area, url})."
        )
        return 1
    booking = json.loads(BOOKING_JSON.read_text())
    trees = {}
    ids = {}
    for page in pages:
        path = built_file(page["address"])
        if not path.is_file():
            fail(page["id"], f"built file missing: {path}")
            continue
        trees[page["id"]] = parse(path)
        ids[page["address"]] = {
            node.attrs["id"] for node in trees[page["id"]].walk() if "id" in node.attrs
        }

    video_map = json.loads((ROOT / "content" / "video-map.json").read_text())
    check_booking_table(pages, booking)
    drafts = read_drafts()

    for page in pages:
        root = trees.get(page["id"])
        if root is None:
            continue
        nodes = list(root.walk())
        check_hrefs(page, nodes, by_address, ids)
        check_booking(page, nodes, booking)
        check_videos(page, nodes, video_map)
        check_prompts(page, nodes, drafts)
        check_analytics_and_resources(page, nodes)

    for message in failures:
        print("FAIL " + message)
    print(f"{len(pages)} pages checked, {len(failures)} failure(s)")
    return 1 if failures else 0


def check_hrefs(page, nodes, by_address, ids):
    pid = page["id"]
    own_ids = ids[page["address"]]
    for node in nodes:
        if "href" in node.attrs:
            href = node.attrs["href"].strip()
            label = f"<{node.tag}> {node.norm_text()[:40]!r}"
            if href in ("", "#"):
                fail(pid, f'{label} has href="{href}"')
                continue
            check_target(pid, label, href, by_address, ids, own_ids)
        if node.tag == "iframe":
            check_iframe(pid, node)
        if node.tag in ("img", "source", "video", "script") and "src" in node.attrs:
            src = node.attrs["src"].strip()
            if src.startswith("/") and not src.startswith("//"):
                check_target(pid, f"<{node.tag}> src", src, by_address, ids, own_ids)


def check_iframe(pid, node):
    """An iframe src must be an internal film address whose out/videos/<film>/index.html exists."""
    src = node.attrs.get("src", "").strip()
    match = re.match(r"^/videos/([a-z0-9-]+)/(\?[^#]*)?$", src)
    if not match:
        fail(pid, f"<iframe> src {src!r} is not an internal /videos/<film>/ address")
        return
    if not (OUT / "videos" / match.group(1) / "index.html").is_file():
        fail(pid, f"<iframe> src {src!r}: out/videos/{match.group(1)}/index.html does not exist")
    if not node.attrs.get("title", "").strip():
        fail(pid, f"<iframe> src {src!r} has no title")


def check_target(pid, label, href, by_address, ids, own_ids):
    if re.match(r"^[a-zA-Z][a-zA-Z0-9+.-]*:", href) or href.startswith("//"):
        return  # external, mailto:, tel:
    if href.startswith("#"):
        if href[1:] not in own_ids:
            fail(pid, f"{label} links to {href}, no such id on the page")
        return
    if not href.startswith("/"):
        fail(pid, f"{label} has the relative link {href!r}; internal links start with /")
        return
    path, _, fragment = href.partition("#")
    path = path.split("?")[0]
    if path in by_address:
        if fragment and fragment not in ids.get(path, set()):
            fail(pid, f"{label} links to {href}, no id {fragment!r} on {path}")
        return
    if (OUT / path.lstrip("/")).is_file():
        return
    if path.endswith("/") and (OUT / path.lstrip("/") / "index.html").is_file():
        return  # a film folder such as /videos/<film>/
    if not path.endswith("/") and path + "/" in by_address:
        fail(pid, f"{label} links to {href} without the closing slash")
    else:
        fail(pid, f"{label} links to {href}: not a page address and no such file in out/")


def check_videos(page, nodes, video_map):
    """The hero slot iframe (and, on home, the 8 tile links) equal content/video-map.json."""
    pid = page["id"]
    slug = "home" if pid == "home" else page["address"].strip("/").split("/")[-1]
    entry = video_map.get(slug)
    frames = [n for n in nodes if n.tag == "iframe"]
    if not isinstance(entry, dict):
        if frames:
            fail(pid, "has an iframe but content/video-map.json has no entry for the page")
        return
    if len(frames) != 1:
        fail(pid, f"{len(frames)} iframes, expected 1 hero film")
    elif frames[0].attrs.get("src") != entry["src"] or frames[0].attrs.get("title") != entry["title"]:
        fail(pid, f"hero iframe {frames[0].attrs.get('src')!r} is not the video-map entry {entry['src']!r}")
    elif frames[0].attrs.get("loading") != "lazy":
        fail(pid, 'hero iframe is not loading="lazy"')
    slot = [n for n in nodes if "hero-demo" in n.attrs.get("class", "").split()]
    if len(slot) != 1 or slot[0].attrs.get("data-video") != entry["film"]:
        fail(pid, "hero slot (.hero-demo) missing or its data-video is not the film")
    elif slot[0].tag == "a":
        fail(pid, "hero slot must not be a link")
    if pid == "home":
        tiles = [n for n in nodes if n.tag == "a" and "ch-demo" in n.attrs.get("class", "").split()]
        expected = video_map["home-tiles"]
        if [t.attrs.get("href") for t in tiles] != [t["src"] for t in expected]:
            fail(pid, "the 8 demo tile links are not the video-map home-tiles (in order)")
        if [t.attrs.get("data-video") for t in tiles] != [t["film"] for t in expected]:
            fail(pid, "the 8 demo tiles have another data-video than the video-map films")


def check_booking(page, nodes, booking):
    pid = page["id"]
    entry = entry_for(booking, page)
    if not entry or not entry.get("url"):
        fail(pid, "content/booking-links.json has no url for this page")
        return
    if not entry.get("area"):
        fail(pid, "content/booking-links.json has no area for this page")
    links = [n for n in nodes if n.tag == "a" and "data-booking" in n.attrs]
    for node in links:
        if node.attrs.get("href") != entry["url"]:
            fail(pid, f"booking link {node.attrs.get('href')!r} is not {entry['url']!r}")
        if entry.get("area") and node.attrs["data-booking"] != entry["area"]:
            fail(pid, f"data-booking {node.attrs['data-booking']!r} is not area {entry['area']!r}")
    for node in nodes:
        href = node.attrs.get("href", "")
        if node.tag == "a" and "calendar.app.google" in href and "data-booking" not in node.attrs:
            fail(pid, f"calendar link without data-booking: {href}")
    design = (DESIGN / page["designFile"]).read_text(encoding="utf-8")
    buttons = len(re.findall(r'<a class="button[^"]*" href="#"', design))
    expected = buttons + 1
    if len(links) != expected:
        fail(
            pid,
            f"{len(links)} booking links, expected {expected} "
            f"({buttons} designed buttons with href=\"#\" + 1 mobile menu)",
        )


def check_booking_table(pages, booking):
    ids_by_file = {page["designFile"]: page["id"] for page in pages}
    page_by_id = {page["id"]: page for page in pages}
    rows = 0
    for line in BOOKING_DOC.read_text(encoding="utf-8").splitlines():
        cells = [c.strip() for c in line.strip().strip("|").split("|")]
        if len(cells) != 3 or not cells[0].startswith("`") or not cells[0].endswith(".html`"):
            continue
        name = cells[0].strip("`")
        design_file = TABLE_FILE_ALIASES.get(name, name)
        pid = ids_by_file.get(design_file)
        if pid is None:
            fail("booking-table", f"table file {name} matches no page in pages.json")
            continue
        rows += 1
        entry = entry_for(booking, page_by_id[pid])
        if not entry or entry.get("url") != cells[2]:
            fail(
                "booking-table",
                f"{pid}: booking-links.json has {entry and entry.get('url')!r}, table has {cells[2]!r}",
            )
    if rows != 14:
        fail("booking-table", f"read {rows} table rows, expected 14")
    for pid in ("imprint", "privacy"):
        entry = entry_for(booking, page_by_id[pid])
        if (entry or {}).get("url") != GENERAL_LINK:
            fail("booking-table", f"{pid} must use the general discovery link {GENERAL_LINK}")
    for page in pages:
        if entry_for(booking, page) is None:
            fail("booking-table", f"booking-links.json has no entry for {page['id']}")


def read_drafts():
    text = ADDRESS_DOC.read_text(encoding="utf-8")
    section = text.split("## Changes to the designed pages", 1)[1].split("## Old addresses", 1)[0]
    drafts = []
    for line in section.splitlines():
        cells = [c.strip() for c in line.strip().strip("|").split("|")]
        if len(cells) == 3 and cells[1].startswith("`/challenges/"):
            drafts.append(cells[1].strip("`"))
    if len(drafts) != 8:
        fail("address-list", f"read {len(drafts)} draft addresses, expected 8")
    return drafts


def check_prompts(page, nodes, drafts):
    pid = page["id"]
    design = (DESIGN / page["designFile"]).read_text(encoding="utf-8")
    wants = 'class="ask-ai"' in design
    claude = [n for n in nodes if n.tag == "a" and "ask-claude" in n.attrs.get("class", "").split()]
    chatgpt = [
        n for n in nodes
        if n.tag == "a" and n.attrs.get("href", "").startswith("https://chatgpt.com/")
    ]
    copy = [n for n in nodes if "data-prompt" in n.attrs]
    if not wants:
        if claude or chatgpt or copy:
            fail(pid, "has ask-your-AI controls but the designed page has none")
        return
    if len(claude) != 1 or len(chatgpt) != 1 or len(copy) != 1:
        fail(pid, f"expected 1 Claude link, 1 ChatGPT link, 1 copy button; found {len(claude)}, {len(chatgpt)}, {len(copy)}")
        return
    carriers = {}
    claude_href = claude[0].attrs.get("href", "")
    app = claude[0].attrs.get("data-app", "")
    gpt = chatgpt[0].attrs.get("href", "")
    if not claude_href.startswith("https://claude.ai/new?q="):
        fail(pid, "Claude href does not start with https://claude.ai/new?q=")
    if not app.startswith("claude://claude.ai/new?q="):
        fail(pid, "Claude data-app does not start with claude://claude.ai/new?q=")
    if not gpt.startswith("https://chatgpt.com/?prompt="):
        fail(pid, "ChatGPT href does not start with https://chatgpt.com/?prompt=")
    carriers["claude href"] = unquote(claude_href.partition("?q=")[2])
    carriers["claude data-app"] = unquote(app.partition("?q=")[2])
    carriers["chatgpt href"] = unquote(gpt.partition("?prompt=")[2])
    carriers["data-prompt"] = copy[0].attrs["data-prompt"]
    reference = carriers["data-prompt"]
    for name, value in carriers.items():
        if value != reference:
            fail(pid, f"prompt in {name} differs from data-prompt")
    final = SITE + page["address"]
    count = reference.count(final)
    if count != 1:
        fail(pid, f"prompt holds {final} {count} times, expected exactly once")
    for draft in drafts:
        if re.search(re.escape(draft) + r"(?![A-Za-z0-9-])", reference):
            fail(pid, f"prompt still holds the draft address {draft}")


def check_analytics_and_resources(page, nodes):
    pid = page["id"]
    for node in nodes:
        if node.tag in SKIP_TEXT or node.norm_text() != "Analytics settings":
            continue
        if any(c.norm_text() == "Analytics settings" for c in node.children):
            continue  # a deeper element holds the text; judge that one
        if node.tag != "button" and not any(a.tag == "button" for a in node.ancestors()):
            fail(pid, f'"Analytics settings" is a <{node.tag}>, must be a <button>')
    for node in nodes:
        if node.tag in ("nav", "header", "footer"):
            for inner in node.walk():
                if inner is not node and inner.tag not in SKIP_TEXT and inner.norm_text().lower() == "resources":
                    fail(pid, f"<{inner.tag}> with text \"Resources\" inside <{node.tag}>")


if __name__ == "__main__":
    sys.exit(main())
