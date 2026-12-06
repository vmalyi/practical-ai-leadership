#!/usr/bin/env python3
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
import gzip
import os
from urllib.parse import urlsplit
from pathlib import Path
root=Path(__file__).resolve().parents[1]/"out"
# The same redirects Cloudflare serves from out/_redirects ("from to status" per line).
redirects={parts[0]:(parts[1],int(parts[2])) for line in ((root/"_redirects").read_text().splitlines() if (root/"_redirects").exists() else []) if len(parts:=line.split())==3}
class Handler(SimpleHTTPRequestHandler):
    extensions_map={**SimpleHTTPRequestHandler.extensions_map,".txt":"text/plain; charset=utf-8",".xml":"application/xml; charset=utf-8"}
    def __init__(self,*args,**kwargs): super().__init__(*args,directory=str(root),**kwargs)
    def do_GET(self):
        target=redirects.get(urlsplit(self.path).path)
        if target: self.send_response(target[1]); self.send_header("Location",target[0]); self.end_headers(); return
        relative=urlsplit(self.path).path.lstrip("/")
        candidate=root/relative
        if candidate.is_dir(): candidate=candidate/"index.html"
        if candidate.is_file() and candidate.suffix in {".html",".css",".js",".txt",".xml",".svg"} and "gzip" in self.headers.get("Accept-Encoding",""):
            body=gzip.compress(candidate.read_bytes(),compresslevel=9)
            content_type=self.guess_type(str(candidate))
            self.send_response(200); self.send_header("Content-Type",content_type); self.send_header("Content-Encoding","gzip"); self.send_header("Vary","Accept-Encoding"); self.send_header("Cache-Control","public, max-age=31536000, immutable" if "/_next/" in self.path else "no-cache"); self.send_header("Content-Length",str(len(body))); self.end_headers(); self.wfile.write(body); return
        super().do_GET()
    def send_error(self,code,message=None,explain=None):
        if code == 404 and (root/"404.html").exists():
            body=(root/"404.html").read_bytes(); self.send_response(404); self.send_header("Content-Type","text/html; charset=utf-8"); self.send_header("Content-Length",str(len(body))); self.end_headers(); self.wfile.write(body); return
        super().send_error(code,message,explain)
port=int(os.environ.get("PAL_SITE_PORT", "8788"))
# A page asks for about 25 files at once, one connection each (HTTP/1.0). Python's default
# listen queue of 5 resets the extra connections when a busy Mac accepts slowly.
class Server(ThreadingHTTPServer): request_queue_size=128
Server(("127.0.0.1",port),Handler).serve_forever()
