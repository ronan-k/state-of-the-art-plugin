"""Story explainer: a tiny static web server with an access check.

route() is a pure function of (method, path, headers), so tests call it without a
socket. The server is the standard library's threading HTTP server: the site is a
few static files and needs no framework.

Only the files named in SITE_FILES and the PNGs in assets/ are ever served. Nothing
else in the folder can leak, whatever ends up in the image.
"""

from __future__ import annotations

import json
import logging
import os
import re
import sys
from dataclasses import dataclass, field
from datetime import datetime, timezone
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit

from server import denied
from server.access import Access

LOGGER = logging.getLogger("explainer")
SITE = Path(os.environ.get("EXPLAINER_SITE_DIR") or Path(__file__).resolve().parent.parent)

SITE_FILES = {
    "/": ("index.html", "text/html; charset=utf-8"),
    "/index.html": ("index.html", "text/html; charset=utf-8"),
    "/engine.js": ("engine.js", "application/javascript; charset=utf-8"),
    "/story.js": ("story.js", "application/javascript; charset=utf-8"),
    "/i18n.js": ("i18n.js", "application/javascript; charset=utf-8"),
    "/site.json": ("site.json", "application/json; charset=utf-8"),
}
_ASSET = re.compile(r"^/assets/([a-z0-9-]+\.png)$")

SECURITY_HEADERS = {
    # The page has two small inline scripts (theme, start-up) and loads one font from Google Fonts.
    "Content-Security-Policy": "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; "
    "font-src https://fonts.gstatic.com; img-src 'self' data:; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'",
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "no-referrer",
    "X-Frame-Options": "DENY",
    "X-Robots-Tag": "noindex, nofollow",
    # Always ask the server again: a new version must never be mixed with cached files.
    "Cache-Control": "no-cache",
}


@dataclass
class Response:
    status: int
    body: bytes = b""
    content_type: str = "text/plain; charset=utf-8"
    headers: dict = field(default_factory=dict)


def audit(action: str, viewer: str | None) -> None:
    """One structured log line (Cloud Logging parses JSON on stdout). Never any page content."""

    print(json.dumps({"severity": "NOTICE", "event": "explainer.access", "action": action, "viewer": viewer,
        "at": datetime.now(timezone.utc).isoformat()}), flush=True)


class App:
    def __init__(self, access: Access, site: Path = SITE, audit_log=audit):
        self.access, self.site, self.audit = access, site, audit_log
        self.conf = denied.load_site(site)
        # The logos named in site.json are also shown on the "no access" page.
        self.open_assets = denied.logo_files(self.conf)

    def route(self, method: str, path: str, headers: dict[str, str]) -> Response:
        if path == "/healthz":
            return Response(200, b"ok")
        if method not in ("GET", "HEAD"):
            return Response(405, b"Method not allowed.")

        viewer = self.access.check(headers)
        asset = _ASSET.fullmatch(path)

        if not viewer.allowed:
            if asset and asset.group(1) in self.open_assets:
                return self._file(f"assets/{asset.group(1)}", "image/png")
            if path in ("/", "/index.html"):
                self.audit("denied", viewer.email)
            accept = {k.lower(): v for k, v in headers.items()}.get("accept-language")
            return Response(403, denied.render(viewer.email, accept, self.conf), "text/html; charset=utf-8", {"Cache-Control": "no-store"})

        if path in SITE_FILES:
            name, ctype = SITE_FILES[path]
            return self._file(name, ctype)
        if asset:
            return self._file(f"assets/{asset.group(1)}", "image/png")
        return Response(404, b"Not found.")

    def _file(self, name: str, ctype: str) -> Response:
        target = (self.site / name).resolve()
        if self.site.resolve() not in target.parents or not target.is_file():
            return Response(404, b"Not found.")
        return Response(200, target.read_bytes(), ctype)


def make_handler(app: App):
    class Handler(BaseHTTPRequestHandler):
        server_version = "explainer"
        sys_version = ""

        def _serve(self, method: str) -> None:
            url = urlsplit(self.path)
            try:
                res = app.route(method, url.path, dict(self.headers.items()))
            except Exception as e:  # never leak details in an error
                LOGGER.error("Request failed: %s", type(e).__name__)
                res = Response(500, b"Server error.")
            self.send_response(res.status)
            self.send_header("Content-Type", res.content_type)
            self.send_header("Content-Length", str(len(res.body)))
            for k, v in {**SECURITY_HEADERS, **res.headers}.items():
                self.send_header(k, v)
            self.end_headers()
            if method != "HEAD":
                self.wfile.write(res.body)

        def do_GET(self):
            self._serve("GET")

        def do_HEAD(self):
            self._serve("HEAD")

        def do_POST(self):
            self._serve("POST")

        def log_message(self, *args):  # the access log above covers what matters
            pass

    return Handler


def build_app_from_env() -> App:
    env = os.environ
    access = Access(
        viewers=env.get("EXPLAINER_VIEWERS", "").split(","),
        audience=env.get("EXPLAINER_IAP_AUDIENCE", ""),
        dev_user=env.get("EXPLAINER_DEV_USER"),
    )
    return App(access)


def main() -> None:
    logging.basicConfig(level=logging.INFO, stream=sys.stdout)
    app = build_app_from_env()
    port = int(os.environ.get("PORT", "8080"))
    ThreadingHTTPServer(("0.0.0.0", port), make_handler(app)).serve_forever()


if __name__ == "__main__":
    main()
