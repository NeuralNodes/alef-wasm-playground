#!/usr/bin/env python3
"""Minimal zero-dependency static server for the ALEF SMI + Merlin WASM Playground.

Serves `spa/` at `/` and `samples/` at `/samples/` with correct `application/wasm`
MIME types and `Cache-Control: no-store` so edits and fresh WASM builds load immediately.
"""

import argparse
import functools
import http.server
import mimetypes
import os
import posixpath
import urllib.parse

ROOT_DIR = os.path.dirname(os.path.abspath(__file__))
SPA_DIR = os.path.join(ROOT_DIR, "spa")
SAMPLES_DIR = os.path.join(ROOT_DIR, "samples")

mimetypes.add_type("application/wasm", ".wasm")
mimetypes.add_type("application/javascript", ".mjs")
mimetypes.add_type("application/javascript", ".js")
mimetypes.add_type("application/json", ".json")


class PlaygroundHandler(http.server.SimpleHTTPRequestHandler):
    extensions_map = {
        **http.server.SimpleHTTPRequestHandler.extensions_map,
        ".wasm": "application/wasm",
        ".js": "application/javascript; charset=utf-8",
        ".mjs": "application/javascript; charset=utf-8",
        ".json": "application/json; charset=utf-8",
        ".css": "text/css; charset=utf-8",
        ".html": "text/html; charset=utf-8",
    }

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        self.send_header("Cross-Origin-Opener-Policy", "same-origin")
        self.send_header("Cross-Origin-Embedder-Policy", "require-corp")
        super().end_headers()

    def translate_path(self, path):
        parsed = urllib.parse.urlsplit(path).path
        clean = posixpath.normpath(urllib.parse.unquote(parsed))
        if clean == "/samples" or clean.startswith("/samples/"):
            rel = clean[len("/samples"):].lstrip("/")
            return os.path.join(SAMPLES_DIR, rel)
        rel = clean.lstrip("/")
        full = os.path.join(SPA_DIR, rel)
        if not rel or os.path.isdir(full):
            return os.path.join(SPA_DIR, "index.html")
        return full

    def log_message(self, fmt, *args):
        print(f"[playground] {self.address_string()} - {fmt % args}", flush=True)


def main():
    parser = argparse.ArgumentParser(description="Serve ALEF SMI + Merlin WASM Playground")
    parser.add_argument("--host", default="127.0.0.1")
    parser.add_argument("--port", type=int, default=8780)
    args = parser.parse_args()

    handler = functools.partial(PlaygroundHandler)
    httpd = http.server.ThreadingHTTPServer((args.host, args.port), handler)
    print(f"ALEF SMI + Merlin WASM Playground", flush=True)
    print(f"  url     : http://{args.host}:{args.port}/", flush=True)
    print(f"  spa     : {SPA_DIR}", flush=True)
    print(f"  samples : {SAMPLES_DIR}", flush=True)
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\nStopped.", flush=True)


if __name__ == "__main__":
    main()
