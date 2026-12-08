"""The "no access" page: friendly, on brand, in English or French.

Shown to a signed-in company account that is not on the access list. It holds no
project content: only the site name and who to write to, both from site.json.
"""

from __future__ import annotations

import json
from html import escape
from pathlib import Path
from urllib.parse import quote

TEXT = {
    "en": {
        "lang": "en",
        "title": "Access needed",
        "kicker": "{tag}",
        "h1": "This page is for the project team",
        "p1": "The {name} explainer shows the internal design of the project. It is confidential, so it opens only for people on the access list.",
        "p2": "Your account is not on the list yet. That is easy to fix.",
        "signed": "You are signed in as",
        "cta": "Ask {team} for access",
        "how": "Write to {contact}. Tell us who you are and why you need the page, and we will come back to you.",
        "subject": "Access to the {name} explainer",
        "body": "Hello,\n\nI would like access to the {name} explainer.\n\nMy team:\nWhy I need it:\n\nThank you.",
        "foot": "{name} · {footer}",
    },
    "fr": {
        "lang": "fr",
        "title": "Accès nécessaire",
        "kicker": "{tag}",
        "h1": "Cette page est réservée à l'équipe projet",
        "p1": "L'explainer {name} montre la conception interne du projet. Il est confidentiel : il ne s'ouvre que pour les personnes de la liste d'accès.",
        "p2": "Votre compte n'est pas encore dans la liste. C'est facile à corriger.",
        "signed": "Vous êtes connecté en tant que",
        "cta": "Demander l'accès à {team}",
        "how": "Écrivez à {contact}. Dites-nous qui vous êtes et pourquoi vous avez besoin de la page, et nous reviendrons vers vous.",
        "subject": "Accès à l'explainer {name}",
        "body": "Bonjour,\n\nJe souhaite accéder à l'explainer {name}.\n\nMon équipe :\nPourquoi j'en ai besoin :\n\nMerci.",
        "foot": "{name} · {footer}",
    },
}


def logo_files(site: dict) -> set[str]:
    """File names (in assets/) of the logos named in site.json."""

    logo = site.get("logo") or {}
    return {Path(v).name for k, v in logo.items() if k in ("light", "dark") and isinstance(v, str) and v.startswith("assets/")}


def load_site(site_dir: Path) -> dict:
    """site.json from the site folder; an empty dict if it is missing."""

    try:
        return json.loads((Path(site_dir) / "site.json").read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return {}


PAGE = """<!doctype html>
<html lang="{lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>{title} · {name}</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;700;800&display=swap" rel="stylesheet">
<style>
:root {{
  --font: "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  --poppy: #f8485e; --poppy-light: #fca2ae; --poppy-lighter: #fddade;
  --paper: #efeeee; --panel: #ffffff; --ink: #3c3c3a; --ink-2: #51514e; --muted: #77756f;
  --line: #dddbdb; --outline: #3c3c3a; --edge: #3c3c3a; --base: #2b2b29;
  --stage-a: #fcfdfe; --stage-b: #dce5ee; --grid: rgba(60, 60, 58, .085);
  --block-t: #6c6c68; --block-l: #4c4c49; --block-r: #3c3c3a;
  --pop: 3px 4px 0 var(--outline);
}}
@media (prefers-color-scheme: dark) {{
  :root {{
    --paper: #130a1e; --panel: #1e142b; --ink: #f6f3f8; --ink-2: #ddd7e3; --muted: #a79fb2;
    --line: #372b45; --outline: #efeeee; --edge: #07030c; --base: #000000;
    --stage-a: #1c1232; --stage-b: #152030; --grid: rgba(201, 213, 225, .09);
    --block-t: #807c86; --block-l: #5f5b66; --block-r: #4d4954;
    --pop: 3px 4px 0 #000000;
  }}
}}
* {{ box-sizing: border-box; }}
html, body {{ margin: 0; min-height: 100%; }}
body {{ background: var(--paper); color: var(--ink); font-family: var(--font); font-size: 14px; line-height: 1.6;
  display: flex; flex-direction: column; min-height: 100vh; }}
.top {{ display: flex; align-items: center; gap: 14px; padding: 12px 20px; background: var(--panel); border-bottom: 1.5px solid var(--line); }}
.top img {{ height: 27px; width: auto; display: block; }}
.top .logo--dark {{ display: none; }}
.sep {{ width: 1.5px; height: 24px; background: var(--line); }}
.name {{ font-weight: 800; font-size: 16px; }}
main {{ flex: 1; display: grid; place-items: center; padding: 28px 16px; }}
.card {{ width: 100%; max-width: 620px; background: var(--panel); border: 1.5px solid var(--outline); border-radius: 18px;
  box-shadow: var(--pop); overflow: hidden; }}
.stage {{ background: linear-gradient(165deg, var(--stage-a), var(--stage-b)); border-bottom: 1.5px solid var(--outline);
  display: grid; place-items: center; padding: 18px 0 8px; }}
.stage svg {{ width: 230px; height: auto; display: block; }}
.grid {{ fill: none; stroke: var(--grid); stroke-width: 1; }}
.tile {{ fill: var(--poppy); fill-opacity: .12; stroke: var(--poppy); stroke-width: 2.2; animation: tile 2s ease-in-out infinite; }}
.b-base {{ fill: var(--base); }}
.b-edge {{ fill: none; stroke: var(--edge); stroke-width: 1.8; stroke-linejoin: round; }}
.b-shine {{ fill: none; stroke: #fff; stroke-width: 1.7; opacity: .55; stroke-linejoin: round; }}
.b-icon {{ fill: none; stroke: #fff; stroke-width: 2.3; stroke-linecap: round; stroke-linejoin: round; }}
.float {{ animation: float 3.6s ease-in-out infinite; }}
@keyframes tile {{ 50% {{ stroke-opacity: .35; fill-opacity: .04; }} }}
@keyframes float {{ 50% {{ transform: translateY(-5px); }} }}
@media (prefers-reduced-motion: reduce) {{ .tile, .float {{ animation: none; }} }}
.body {{ padding: 22px 26px 26px; }}
.kicker {{ display: inline-block; font-size: 10.5px; font-weight: 700; letter-spacing: .08em; text-transform: uppercase;
  background: var(--poppy-lighter); color: #3c3c3a; border: 1.5px solid var(--outline); border-radius: 999px; padding: 1px 10px; }}
h1 {{ font-size: 24px; line-height: 1.25; margin: 12px 0 0; font-weight: 800; }}
h1::after {{ content: ""; display: block; width: 44px; height: 4px; border-radius: 2px; background: var(--poppy); margin-top: 10px; }}
p {{ margin: 14px 0 0; color: var(--ink-2); }}
.signed {{ margin-top: 16px; padding: 9px 12px; border: 1.5px dashed var(--line); border-radius: 10px; font-size: 12.5px; color: var(--muted); overflow-wrap: anywhere; }}
.signed b {{ color: var(--ink); }}
.cta {{ display: inline-flex; align-items: center; gap: 9px; margin-top: 20px; padding: 10px 16px; background: var(--poppy); color: #fff;
  font-weight: 800; text-decoration: none; border: 1.5px solid var(--outline); border-radius: 10px; box-shadow: var(--pop); transition: transform .08s; }}
.cta:hover {{ transform: translate(-1px, -1px); }}
.cta:active {{ transform: translate(2px, 3px); box-shadow: none; }}
.cta:focus-visible {{ outline: 2px solid var(--poppy); outline-offset: 3px; }}
.cta svg {{ width: 16px; height: 16px; fill: none; stroke: currentColor; stroke-width: 2.2; stroke-linecap: round; stroke-linejoin: round; }}
.how {{ font-size: 12.5px; color: var(--muted); }}
.how a {{ color: var(--ink); font-weight: 700; }}
footer {{ text-align: center; padding: 14px 16px 20px; font-size: 11px; color: var(--muted); }}
@media (max-width: 520px) {{ h1 {{ font-size: 20px; }} .body {{ padding: 18px 18px 22px; }} .name {{ font-size: 13.5px; }} }}
@media (prefers-color-scheme: dark) {{ .top .logo--light {{ display: none; }} .top .logo--dark {{ display: block; }} }}
</style>
</head>
<body>
<header class="top">
  {logo_block}  <span class="name">{name}</span>
</header>
<main>
  <section class="card">
    <div class="stage" aria-hidden="true">
      <svg viewBox="-130 -112 260 190">
        <defs><pattern id="g" width="80" height="40" patternUnits="userSpaceOnUse" patternTransform="translate(-40 0)"><path class="grid" d="M0 20 L40 0 L80 20 L40 40 Z"/></pattern></defs>
        <rect x="-130" y="-112" width="260" height="190" fill="url(#g)"/>
        <path class="tile" d="M0,-52 L104,0 L0,52 L-104,0 Z" transform="translate(0 8)"/>
        <g class="float">
          <path class="b-base" d="M0,-80 L80,-40 L80,0 L0,40 L-80,0 L-80,-40 Z" transform="translate(0 7)"/>
          <path d="M-80,-40 L0,0 L0,40 L-80,0 Z" fill="var(--block-l)"/>
          <path d="M0,0 L80,-40 L80,0 L0,40 Z" fill="var(--block-r)"/>
          <path d="M0,-80 L80,-40 L0,0 L-80,-40 Z" fill="var(--block-t)"/>
          <path class="b-shine" d="M-80,-40 L0,0 L80,-40" transform="translate(0 2)"/>
          <path class="b-edge" d="M0,-80 L80,-40 L80,0 L0,40 L-80,0 L-80,-40 Z"/>
          <path class="b-icon" d="M7 11h10v9H7z M9 11V8a3 3 0 016 0v3" transform="translate(0 -40) matrix(1.35 .675 -1.35 .675 0 0) translate(-12 -13)"/>
        </g>
      </svg>
    </div>
    <div class="body">
      <span class="kicker">{kicker}</span>
      <h1>{h1}</h1>
      <p>{p1}</p>
      <p>{p2}</p>
      {signed_block}
      <a class="cta" href="{mailto}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16v12H4z M4 7l8 6 8-6"/></svg>{cta}</a>
      <p class="how">{how}</p>
    </div>
  </section>
</main>
<footer>{foot}</footer>
</body>
</html>
"""


def pick_language(accept_language: str | None) -> str:
    """French when the browser asks for it first; English otherwise."""

    first = (accept_language or "").split(",")[0].strip().lower()
    return "fr" if first.startswith("fr") else "en"


def render(email: str | None, accept_language: str | None = None, site: dict | None = None) -> bytes:
    lang = pick_language(accept_language)
    site = site or {}

    def pick(v, default=""):
        if isinstance(v, dict):
            return v.get(lang) or v.get("en") or default
        return v or default

    values = {
        "name": pick(site.get("name"), "Explainer"),
        "tag": pick(site.get("tag"), "Confidential"),
        "team": pick(site.get("team"), "the project team"),
        "footer": pick(site.get("footer")),
    }
    contact = site.get("contact") or ""
    logo = site.get("logo") or {}
    logo_block = ""
    if logo.get("light"):
        alt = escape(logo.get("alt") or "", quote=True)
        light = escape("/" + logo["light"].lstrip("/"), quote=True)
        dark = escape("/" + (logo.get("dark") or logo["light"]).lstrip("/"), quote=True)
        logo_block = (f'<img class="logo--light" src="{light}" alt="{alt}" height="27">\n'
            f'  <img class="logo--dark" src="{dark}" alt="{alt}" height="27">\n'
            '  <span class="sep" aria-hidden="true"></span>\n  ')
    t = {k: (v.format(**values, contact="{contact}") if k != "lang" else v) for k, v in TEXT[lang].items()}
    mailto = f"mailto:{contact}?subject={quote(t['subject'])}&body={quote(t['body'])}"
    signed = f'<div class="signed">{escape(t["signed"])} <b>{escape(email)}</b></div>' if email else ""
    contact_link = f'<a href="mailto:{escape(contact, quote=True)}">{escape(contact)}</a>'
    return PAGE.format(
        lang=t["lang"], logo_block=logo_block, title=escape(t["title"]), name=escape(values["name"]), kicker=escape(t["kicker"]),
        h1=escape(t["h1"]), p1=escape(t["p1"]), p2=escape(t["p2"]), signed_block=signed,
        mailto=escape(mailto, quote=True), cta=escape(t["cta"]),
        how=escape(t["how"]).replace("{contact}", contact_link), foot=escape(t["foot"].strip(" ·")),
    ).encode("utf-8")
