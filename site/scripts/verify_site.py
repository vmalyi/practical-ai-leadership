#!/usr/bin/env python3
"""Verify the built static site from its HTML files, without live requests."""
import json
import re
import sys
from pathlib import Path
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "out"
PAGES = json.loads((ROOT / "content" / "pages.json").read_text())["pages"]
# Hosts that built HTML may point to. Add a host here when a page needs one.
ALLOWED_EXTERNAL_HOSTS = [
    "linkedin.com",
    "www.linkedin.com",
    "claude.ai",
    "chatgpt.com",
    "calendar.google.com",
    "calendar.app.google",
    "sengi.ai",
    # The site's own origin (canonical and social-card URLs from P1-WP-09).
    "practical-ai-leadership.com",
    # Source links in the approved copy (home "why" section, privacy page supervisory authority).
    "www.manpowergroup.com",
    "recruitwithatlas.com",
    "www.anthropic.com",
    "fortune.com",
    "www.ldi.nrw.de",
]
URL_PATTERN = re.compile(r"""(?:href|src|action|poster|content)=["'](https?://[^"']+)["']""", re.I)
# Hosts that appear as plain data (not requests) in every Next.js document: the XML namespace of inline SVG and the
# React error-decoder text are not loaded by the browser.
NAMESPACE_HOSTS = {"www.w3.org"}


def page_file(address: str) -> Path:
    return OUT / "index.html" if address == "/" else OUT / address.strip("/") / "index.html"


def main() -> int:
    failures: list[str] = []
    if not OUT.is_dir():
        print("out/ does not exist; run the build first")
        return 1
    if len(PAGES) != 16:
        failures.append(f"pages.json has {len(PAGES)} pages, expected 16")
    for page in PAGES:
        path = page_file(page["address"])
        if not path.is_file():
            failures.append(f"missing built page {path.relative_to(ROOT)} for {page['address']}")
            continue
        text = path.read_text(encoding="utf-8")
        if re.search(r"""href=["']#["']""", text):
            failures.append(f"{page['address']}: contains href=\"#\"")
        for src in re.findall(r"""<iframe[^>]*?\ssrc=["']([^"']*)["']""", text):
            film = re.match(r"^/videos/([a-z0-9-]+)/(?:\?[^#]*)?$", src.replace("&amp;", "&"))
            if not film or not (OUT / "videos" / film.group(1) / "index.html").is_file():
                failures.append(f"{page['address']}: iframe src {src} does not point to an existing out/videos/<film>/index.html")
        if f"<h1" not in text:
            failures.append(f"{page['address']}: no h1")
    html_files = sorted(OUT.rglob("*.html"))
    if not html_files:
        failures.append("no built HTML files")
    for path in html_files:
        text = path.read_text(encoding="utf-8")
        for url in URL_PATTERN.findall(text):
            host = urlsplit(url).hostname or ""
            if host in NAMESPACE_HOSTS or host in ALLOWED_EXTERNAL_HOSTS:
                continue
            failures.append(f"{path.relative_to(OUT)}: external host {host} ({url})")
    if failures:
        print("site verification failed:\n" + "\n".join(failures))
        return 1
    print(f"site verification: pass ({len(PAGES)} pages, {len(html_files)} HTML files)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
