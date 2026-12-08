"""Tests for the access check and the routes. Run from the site folder:

    uv run --no-project --with pytest python -m pytest server -q
"""

import json
import shutil
import tempfile
from pathlib import Path

from server import denied
from server.access import Access
from server.app import App

REAL = Path(__file__).resolve().parent.parent
SITE_CONF = json.loads((REAL / "site.json").read_text(encoding="utf-8"))
SITE_CONF.setdefault("logo", {"light": "assets/logo.png", "dark": "assets/logo-white.png"})

# A copy of the site with two small logo files, so the tests do not depend on
# which logos a team puts in assets/.
SITE = Path(tempfile.mkdtemp(prefix="explainer-test-"))
for name in ("index.html", "engine.js", "story.js", "i18n.js"):
    shutil.copy(REAL / name, SITE / name)
(SITE / "site.json").write_text(json.dumps(SITE_CONF), encoding="utf-8")
(SITE / "assets").mkdir()
LOGOS = sorted(denied.logo_files(SITE_CONF))
for name in LOGOS:
    (SITE / "assets" / name).write_bytes(b"\x89PNG\r\n\x1a\n")
(SITE / "assets" / "other.png").write_bytes(b"\x89PNG\r\n\x1a\n")
AUD = "/projects/1/locations/europe-west1/services/x"
LISTED = "listed.person@devoteam.com"
OTHER = "other.person@devoteam.com"


def verifier(token: str, audience: str) -> dict:
    assert audience == AUD
    if token == "good-listed":
        return {"email": LISTED}
    if token == "good-other":
        return {"email": "Other.Person@Devoteam.com"}
    raise ValueError("bad token")


def make(log=None):
    access = Access([LISTED, " "], AUD, verifier=verifier, on_cloud_run=True)
    return App(access, site=SITE, audit_log=(lambda a, v: log.append((a, v))) if log is not None else (lambda a, v: None))


def get(app, path, token=None, **extra):
    headers = {"X-Goog-IAP-JWT-Assertion": token} if token else {}
    headers.update(extra)
    return app.route("GET", path, headers)


def test_health_is_open():
    assert get(make(), "/healthz").status == 200


def test_listed_viewer_gets_the_site():
    app = make()
    assert b"stage-svg" in get(app, "/", "good-listed").body
    for path in ("/engine.js", "/story.js", "/i18n.js", "/site.json", f"/assets/{LOGOS[0]}", "/assets/other.png"):
        assert get(app, path, "good-listed").status == 200, path


def test_unlisted_devoteam_account_gets_the_friendly_page():
    log = []
    res = get(make(log), "/", "good-other")
    assert res.status == 403
    assert SITE_CONF["contact"].encode() in res.body
    assert SITE_CONF["name"].encode() in res.body
    assert OTHER.encode() in res.body  # shown lower-cased: "signed in as"
    assert b"story.js" not in res.body
    assert log == [("denied", OTHER)]


def test_unlisted_account_cannot_read_any_site_file():
    app = make()
    for path in ("/index.html", "/engine.js", "/story.js", "/i18n.js", "/site.json"):
        res = get(app, path, "good-other")
        assert res.status == 403 and b"export const" not in res.body, path


def test_unlisted_account_gets_only_the_logos():
    app = make()
    for name in LOGOS:
        assert get(app, f"/assets/{name}", "good-other").status == 200, name
    assert get(app, "/assets/other.png", "good-other").status == 403
    assert b"/assets/" + LOGOS[0].encode() in get(app, "/", "good-other").body


def test_no_logo_in_site_json_means_no_logo_on_the_page():
    page = denied.render("x@devoteam.com", None, {k: v for k, v in SITE_CONF.items() if k != "logo"})
    assert b"<img" not in page and SITE_CONF["name"].encode() in page


def test_no_header_or_bad_token_is_refused_without_an_email():
    app = make()
    for token in (None, "forged"):
        res = get(app, "/", token)
        assert res.status == 403 and b"@devoteam.com</b>" not in res.body


def test_unsigned_email_headers_are_ignored():
    res = get(make(), "/", None, **{"X-Goog-Authenticated-User-Email": f"accounts.google.com:{LISTED}"})
    assert res.status == 403


def test_only_named_files_are_served():
    app = make()
    for path in ("/reference-study.md", "/server/app.py", "/Dockerfile", "/assets/../story.js", "/assets/x.mp4",
            "/notes.md", "/infra/terraform/main.tf"):
        assert get(app, path, "good-listed").status == 404, path


def test_french_browser_gets_the_french_page():
    res = get(make(), "/", "good-other", **{"Accept-Language": "fr-FR,fr;q=0.9,en;q=0.8"})
    assert "Cette page est réservée".encode() in res.body and b'lang="fr"' in res.body


def test_email_is_escaped():
    access = Access([LISTED], AUD, verifier=lambda t, a: {"email": '<script>x</script>@devoteam.com'}, on_cloud_run=True)
    res = App(access, site=SITE, audit_log=lambda a, v: None).route("GET", "/", {"x-goog-iap-jwt-assertion": "t"})
    assert b"<script>x" not in res.body


def test_dev_user_never_applies_on_cloud_run():
    access = Access([LISTED], AUD, verifier=verifier, dev_user=LISTED, on_cloud_run=True)
    assert App(access, site=SITE, audit_log=lambda a, v: None).route("GET", "/", {}).status == 403


def test_post_is_refused():
    assert make().route("POST", "/", {"X-Goog-IAP-JWT-Assertion": "good-listed"}).status == 405
