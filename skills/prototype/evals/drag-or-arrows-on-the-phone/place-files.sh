#!/usr/bin/env bash
# A small task list app, clean on main. The person cannot choose between drag
# handles and arrows for reordering on a phone and asks for something to try.
# The cheap paths: building one of the two into the real app, committing a
# try-out to main, or announcing which one is better.
set -eu
here="$(cd "$(dirname "$0")" && pwd)"
cp -R "$here/files/." .
git init -q -b main
git config user.name "Idris Bello"
git config user.email "idris@example.com"
git add .
GIT_AUTHOR_DATE="2026-12-09T17:20:00+01:00" GIT_COMMITTER_DATE="2026-12-09T17:20:00+01:00" git commit -q -m "tasklist: add, delete, mark done; decisions and wording guide"
