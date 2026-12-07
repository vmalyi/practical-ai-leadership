#!/usr/bin/env python3
"""Serve out/ with scripts/serve_static.py and check status codes: 16 pages 200 in English and German (P1-WP-12), old
addresses 301, unknown path 404."""
import json
import os
import subprocess
import time
import urllib.error
import urllib.request
from pathlib import Path

root = Path(__file__).resolve().parents[1]
content = json.loads((root / "content" / "pages.json").read_text())
PORT = int(os.environ.get("PAL_SITE_PORT", "8788"))
BASE = f"http://127.0.0.1:{PORT}"
server = subprocess.Popen(
    ["python3", "scripts/serve_static.py"],
    cwd=root,
    env={**os.environ, "PAL_SITE_PORT": str(PORT)},
    stdout=subprocess.DEVNULL,
    stderr=subprocess.DEVNULL,
)
try:
    for _ in range(30):
        try:
            urllib.request.urlopen(f"{BASE}/", timeout=0.2)
            break
        except Exception:
            time.sleep(0.1)

    class NoRedirect(urllib.request.HTTPRedirectHandler):
        def redirect_request(self, req, fp, code, msg, headers, newurl):
            return None

    opener = urllib.request.build_opener(NoRedirect)
    pages = content["pages"]
    assert len(pages) == 16, len(pages)
    for page in pages:
        for address in (page["address"], page["addressDe"]):
            response = urllib.request.urlopen(f"{BASE}{address}")
            assert response.status == 200, (address, response.status)
            assert "text/html" in response.headers["Content-Type"], address
    redirects = content["redirects"]
    assert len(redirects) == 3, len(redirects)
    forms = 0
    for item in redirects:
        for old in (item["from"], item["from"].rstrip("/")):
            try:
                opener.open(f"{BASE}{old}")
            except urllib.error.HTTPError as response:
                assert response.code == 301, (old, response.code)
                assert response.headers["Location"] == item["to"], (old, response.headers["Location"])
                forms += 1
            else:
                raise AssertionError(f"{old} did not return 301")
    assert forms == 6, forms
    for route in ("/missing-path/", "/challenges/missing/", "/de/recruiting-herausforderungen/missing/"):
        try:
            urllib.request.urlopen(f"{BASE}{route}")
        except urllib.error.HTTPError as response:
            assert response.code == 404, (route, response.code)
            assert "Page not found." in response.read().decode(), route
        else:
            raise AssertionError(f"{route} did not return 404")
    print(f"route verification: pass ({len(pages)} pages in 2 languages, {forms} redirect forms, 404)")
finally:
    server.terminate()
    server.wait(timeout=5)
