# Birchfield Allotments website

Plain static site. Nothing runs on the host: it only serves the files in `public/`.

## How it works

- Pages live in `pages/` as HTML fragments. `templates/page.html` wraps them.
- `nav.txt` lists the pages shown in the menu, one `slug|Title` per line.
- `python3 build.py` writes the finished site into `public/`.
- Tomas uploads `public/` by hand to the free static hosting the parish gives us, usually on Sunday evening.

## Add a page

    sh scripts/new-page.sh <slug> "<Title>"

This creates `pages/<slug>.html` from a stub and adds the page to the menu. Then run `python3 build.py`.

## Things to know

- Python 3 standard library only, no install step.
- Committee decisions that affect the site are in `notes/committee-decisions.md`. Read them before adding anything.
