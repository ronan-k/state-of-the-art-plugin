#!/usr/bin/env bash
# One staff note, docs/office-move.md, ten sentences. Five are plain and must
# come back exactly as written (last day, 45 desks, the crate, the badges with
# their "may not", who to ask). Three carry a fact wrapped in filler (the
# address and date, what the movers pack, the 12 parking spaces). Two carry
# no fact (the closing pair). Dates are those of January 2027.
set -eu
here="$(cd "$(dirname "$0")" && pwd)"
cp -R "$here/files/." .

git init -q -b main
git config user.name "Salomé Brun"
git config user.email "salome@example.com"
git add .
GIT_AUTHOR_DATE="2026-12-18T10:00:00+01:00" GIT_COMMITTER_DATE="2026-12-18T10:00:00+01:00" git commit -q -m "Note: office move"
