#!/usr/bin/env python3
"""Serve the site/ folder. Standard library only."""
import functools
import http.server
import pathlib

SITE = pathlib.Path(__file__).parent / "site"

if __name__ == "__main__":
    handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(SITE))
    http.server.ThreadingHTTPServer(("0.0.0.0", 8000), handler).serve_forever()
