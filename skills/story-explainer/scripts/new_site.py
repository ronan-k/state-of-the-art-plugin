"""Create a new story explainer site from the skill's template.

Usage (from anywhere):

    uv run --no-project python <skill>/scripts/new_site.py <dest> --name "Expense Helper" \
        --contact team@devoteam.com [--tag-en "C2 internal · Group IT"] [--tag-fr "..."] \
        [--team-en "the project team"] [--team-fr "l'équipe projet"] [--footer "Devoteam Group IT"]

It copies the template (site, server, Dockerfile, Terraform) into <dest>, writes
site.json, and never overwrites a folder that already has files in it.
"""

from __future__ import annotations

import argparse
import json
import shutil
import sys
from pathlib import Path

TEMPLATE = Path(__file__).resolve().parent.parent / "template"


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("dest", type=Path)
    ap.add_argument("--name", required=True, help="Shown in the top bar, the tab title and the no-access page")
    ap.add_argument("--contact", required=True, help="Email that people write to for access")
    ap.add_argument("--tag-en", default="C2 internal")
    ap.add_argument("--tag-fr", default="C2 interne")
    ap.add_argument("--team-en", default="the project team")
    ap.add_argument("--team-fr", default="l'équipe projet")
    ap.add_argument("--footer", default="Devoteam")
    a = ap.parse_args(argv)

    dest: Path = a.dest.resolve()
    if dest.exists() and any(dest.iterdir()):
        print(f"Stop: {dest} already has files. Pick an empty or new folder.", file=sys.stderr)
        return 1
    shutil.copytree(TEMPLATE, dest, dirs_exist_ok=True,
                    ignore=shutil.ignore_patterns("__pycache__", ".pytest_cache", "*.pyc"))
    site = {
        "name": a.name,
        "tag": {"en": a.tag_en, "fr": a.tag_fr},
        "team": {"en": a.team_en, "fr": a.team_fr},
        "contact": a.contact,
        "footer": a.footer,
    }
    # Keep the template's logo setting: the files are in assets/ (see assets/README.md).
    logo = json.loads((TEMPLATE / "site.json").read_text(encoding="utf-8")).get("logo")
    if logo:
        site["logo"] = logo
    (dest / "site.json").write_text(json.dumps(site, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Created {dest}")
    print("Next: write story.js (start from the example inside), then preview with")
    print(f'  uv run --no-project python -m http.server 8765 --directory "{dest}"')
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
