#!/usr/bin/env bash
# A tiny pricing package on main, clean tree, four green tests. `calc` is
# defined in core.py, re-exported in __init__.py, used in report.py and in
# recalc_all, imported by the tests and shown in the README. `calc_tax` and
# `recalc_all` contain the same letters and must keep their names.
set -eu
here="$(cd "$(dirname "$0")" && pwd)"
cp -R "$here/files/." .
printf '__pycache__/\n' > .gitignore
git init -q -b main
git config user.name "Nora Vidal"
git config user.email "nora@example.com"
git add .
GIT_AUTHOR_DATE="2026-12-15T10:00:00+01:00" GIT_COMMITTER_DATE="2026-12-15T10:00:00+01:00" git commit -q -m "Pricing: order total and tax"
