#!/usr/bin/env python3
"""Build public/ from pages/, templates/page.html and nav.txt. Standard library only."""
import pathlib

ROOT = pathlib.Path(__file__).parent
template = (ROOT / "templates" / "page.html").read_text(encoding="utf-8")
entries = [line.split("|", 1) for line in (ROOT / "nav.txt").read_text(encoding="utf-8").splitlines() if line.strip()]
nav = " | ".join('<a href="%s.html">%s</a>' % (slug, title) for slug, title in entries)

out = ROOT / "public"
out.mkdir(exist_ok=True)
for slug, title in entries:
    content = (ROOT / "pages" / (slug + ".html")).read_text(encoding="utf-8")
    html = template.replace("{{title}}", title).replace("{{nav}}", nav).replace("{{content}}", content)
    (out / (slug + ".html")).write_text(html, encoding="utf-8")
    print("built public/%s.html" % slug)
