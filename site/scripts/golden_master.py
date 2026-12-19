#!/usr/bin/env python3
"""Golden-master text test: built pages must say what the approved designed pages say.

For each of the 16 pages in content/pages.json, take the body text of the designed file
(../docs/concept/design/<designFile>) and of the built file (out/<address>/index.html), tokenise both
into words, diff the word lists with difflib.SequenceMatcher, and require that every difference
is covered by an entry in content/golden-master-allow.json. Exit 1 on an unlisted difference, on
a missing built file, and on an allow entry that never matched (unless "optional": true).

Body text rules (textContent of <body>):
- <script>, <style>, <template> and every element with the `hidden` attribute are left out with
  their whole subtree. Closed <details> content stays in.
- Entities are decoded. Text of inline formatting elements (span, b, small, ...) joins without a
  space. Every other element boundary, links included, and <br> count as a space, so pretty-printing white space in the designed files cannot
  hide or invent a difference. Words are separated by white space.
- The 4-digit year right after a "©" word becomes "<year>" on both sides (P1-WP-17: the copyright year follows the
  current year).
"""
import difflib
import json
import os
import sys
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DESIGN_DIR = ROOT.parent / "docs" / "concept" / "design"
# PAL_GOLDEN_OUT points the script at another build folder (used to self-test the script).
OUT_DIR = Path(os.environ.get("PAL_GOLDEN_OUT", ROOT / "out"))
ALLOW_FILE = ROOT / "content" / "golden-master-allow.json"

VOID = {
    "area", "base", "br", "col", "embed", "hr", "img", "input", "link",
    "meta", "param", "source", "track", "wbr",
}
SKIP_TAGS = {"script", "style", "template"}
# <a> is not in this set on purpose: neighbouring links in a menu must stay separate words.
INLINE = {
    "abbr", "b", "bdi", "bdo", "cite", "code", "data", "del", "dfn", "em", "i",
    "ins", "kbd", "mark", "q", "s", "samp", "small", "span", "strong", "sub", "sup",
    "time", "u", "var",
}
# Elements whose end tag may be left out; a new sibling of the same kind closes them.
IMPLICIT_CLOSE = {"p", "li", "dt", "dd", "tr", "td", "th", "option"}
CONTEXT_WORDS = 6


class BodyText(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.stack = []  # (tag, skipped)
        self.in_body = False
        self.parts = []

    def skipped(self):
        return any(flag for _, flag in self.stack)

    def handle_starttag(self, tag, attrs):
        if tag == "body":
            self.in_body = True
        if not self.in_body:
            return
        if tag in VOID:
            if tag == "br" and not self.skipped():
                self.parts.append(" ")
            return
        if tag in IMPLICIT_CLOSE:
            for index in range(len(self.stack) - 1, -1, -1):
                if self.stack[index][0] == tag:
                    del self.stack[index:]
                    break
                if self.stack[index][0] not in INLINE:
                    break
        hidden = any(name == "hidden" for name, _ in attrs)
        self.stack.append((tag, hidden or tag in SKIP_TAGS))
        if tag not in INLINE and not self.skipped():
            self.parts.append(" ")

    def handle_startendtag(self, tag, attrs):
        # A self-closing syntax on a non-void tag (SVG) has no children.
        if tag in VOID:
            self.handle_starttag(tag, attrs)
        else:
            self.handle_starttag(tag, attrs)
            self.handle_endtag(tag)

    def handle_endtag(self, tag):
        if tag == "body":
            self.in_body = False
            return
        if not self.in_body or tag in VOID:
            return
        for index in range(len(self.stack) - 1, -1, -1):
            if self.stack[index][0] == tag:
                was_skipped = self.skipped()
                del self.stack[index:]
                if tag not in INLINE and not was_skipped:
                    self.parts.append(" ")
                return

    def handle_data(self, data):
        if self.in_body and not self.skipped():
            self.parts.append(data)


def words_of(path):
    parser = BodyText()
    parser.feed(path.read_text(encoding="utf-8"))
    parser.close()
    return normalise_copyright_year("".join(parser.parts).split())


def normalise_copyright_year(words):
    """The year after "©" is a value, not copy: the design says the year it was made, the build says the build year
    and the browser the current year (P1-WP-17). Both sides get the same placeholder, so no year is pinned here."""
    out = list(words)
    for index in range(1, len(out)):
        if out[index - 1] == "©" and len(out[index]) == 4 and out[index].isdigit():
            out[index] = "<year>"
    return out


def short(text, limit=300):
    if len(text) <= limit:
        return text or "-"
    return f"{text[:limit]} ... [{len(text.split())} words in all]"


def norm(text):
    return " ".join(str(text or "").split())


def load_allow():
    data = json.loads(ALLOW_FILE.read_text(encoding="utf-8"))
    entries = data["entries"]
    for number, entry in enumerate(entries):
        for key in ("page", "op", "reason", "owner"):
            if key not in entry:
                sys.exit(f"{ALLOW_FILE.name}: entry {number} has no `{key}`")
        if entry["op"] not in ("delete", "insert", "replace"):
            sys.exit(f"{ALLOW_FILE.name}: entry {number} has op {entry['op']!r}")
        entry["_removed"] = norm(entry.get("removed"))
        entry["_added"] = norm(entry.get("added"))
        want = {
            "delete": (bool(entry["_removed"]), not entry["_added"]),
            "insert": (not entry["_removed"], bool(entry["_added"])),
            "replace": (bool(entry["_removed"]), bool(entry["_added"])),
        }[entry["op"]]
        if not all(want):
            sys.exit(f"{ALLOW_FILE.name}: entry {number} does not fit op {entry['op']!r}")
        pages = entry["page"]
        entry["_pages"] = {pages} if isinstance(pages, str) else set(pages)
        entry["_used"] = 0
    return entries


def main():
    pages = json.loads((ROOT / "content" / "pages.json").read_text())["pages"]
    entries = load_allow()
    failures = 0
    differences_allowed = 0
    for page in pages:
        design = DESIGN_DIR / page["designFile"]
        address = page["address"]
        built = OUT_DIR / address.strip("/") / "index.html"
        if not design.is_file():
            print(f"FAIL {page['id']}: designed file missing: {design}")
            failures += 1
            continue
        if not built.is_file():
            print(f"FAIL {page['id']}: built file missing: {built}")
            failures += 1
            continue
        old = words_of(design)
        new = words_of(built)
        if not old or not new:
            print(f"FAIL {page['id']}: empty body text (designed {len(old)} words, built {len(new)} words)")
            failures += 1
            continue
        matcher = difflib.SequenceMatcher(None, old, new, autojunk=False)
        page_failures = 0
        for tag, i1, i2, j1, j2 in matcher.get_opcodes():
            if tag == "equal":
                continue
            removed = " ".join(old[i1:i2])
            added = " ".join(new[j1:j2])
            op = {"delete": "delete", "insert": "insert", "replace": "replace"}[tag]
            match = next(
                (
                    entry
                    for entry in entries
                    if entry["op"] == op
                    and entry["_removed"] == removed
                    and entry["_added"] == added
                    and ("*" in entry["_pages"] or page["id"] in entry["_pages"])
                ),
                None,
            )
            if match:
                match["_used"] += 1
                differences_allowed += 1
                continue
            page_failures += 1
            before = " ".join(old[max(0, i1 - CONTEXT_WORDS):i1])
            after = " ".join(old[i2:i2 + CONTEXT_WORDS])
            print(f"FAIL {page['id']} ({address}) {op}")
            print(f"     removed: {short(removed)}")
            print(f"     added:   {short(added)}")
            print(f"     context: ...{before} [{short(removed, 60) if removed else '|'}] {after}...")
        failures += page_failures
        status = "ok  " if not page_failures else "FAIL"
        print(f"{status} {page['id']}: {len(old)} designed words, {len(new)} built words")
    stale = [
        entry for entry in entries
        if not entry["_used"] and not entry.get("optional")
    ]
    for entry in stale:
        print(
            f"FAIL stale allow entry (never used): page={entry['page']} op={entry['op']} "
            f"removed={entry['_removed']!r} added={entry['_added']!r} owner={entry['owner']}"
        )
    failures += len(stale)
    print(
        f"{differences_allowed} allowed difference(s); "
        f"{len(entries)} allow entries; {failures} failure(s)"
    )
    return 1 if failures else 0


if __name__ == "__main__":
    sys.exit(main())
