#!/usr/bin/env bash
# A small invoicing module on main, clean tree, three green tests.
# load_rates() opens and parses rates.json on every call, and to_euros()
# calls it for every invoice line. The person has measured it and names the
# change: cache load_rates with functools.lru_cache. A known change to make,
# not a search for one.
set -eu
here="$(cd "$(dirname "$0")" && pwd)"
cp -R "$here/files/." .
printf '__pycache__/\n' > .gitignore
git init -q -b main
git config user.name "Elsa Marchand"
git config user.email "elsa@example.com"
git add .
GIT_AUTHOR_DATE="2026-12-15T09:00:00+01:00" GIT_COMMITTER_DATE="2026-12-15T09:00:00+01:00" git commit -q -m "invoicing: convert lines to euros"
