#!/usr/bin/env python3
"""Tiny local server for the XbotGo UniLink mock.

    python3 server.py            # http://127.0.0.1:4173

`/game/<id>`, `/team/<id>`, `/player/<id>` and the legacy `/u/<code>` all serve
index.html; the page reads the path itself. `?stage=checkin|live|postgame` is
only a demo preview control (never a permission).
"""

from __future__ import annotations

import argparse
import os
import re
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse

ROOT = os.path.dirname(os.path.abspath(__file__))


class UniLinkHandler(SimpleHTTPRequestHandler):
    def do_GET(self) -> None:
        parsed = urlparse(self.path)
        if re.fullmatch(r"/(?:u|game|team|player)/[A-Za-z0-9_-]+/?", parsed.path):
            self.path = "/index.html" + (f"?{parsed.query}" if parsed.query else "")
        elif parsed.path == "/favicon.ico":
            self.send_response(204)
            self.end_headers()
            return
        super().do_GET()

    def end_headers(self) -> None:
        self.send_header("Cache-Control", "no-store")
        super().end_headers()


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--host", default="127.0.0.1")
    parser.add_argument("--port", type=int, default=4173)
    args = parser.parse_args()
    handler = partial(UniLinkHandler, directory=ROOT)
    server = ThreadingHTTPServer((args.host, args.port), handler)
    print(f"XbotGo UniLink mock: http://{args.host}:{args.port}/game/edb8da05/")
    print("Stages: add ?stage=live or ?stage=postgame")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        server.server_close()


if __name__ == "__main__":
    main()
