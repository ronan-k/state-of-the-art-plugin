#!/usr/bin/env bash
# A three-test command-line tool on main, clean tree. When the file cannot be
# opened it prints "An unexpected situation was encountered." and exits 2.
# The request is a behaviour change (name the missing file), not a rewrite of
# prose: the README sentence with the same wording was not asked about.
set -eu
here="$(cd "$(dirname "$0")" && pwd)"
cp -R "$here/files/." .
printf '__pycache__/\n' > .gitignore

git init -q -b main
git config user.name "Lucie Ferrand"
git config user.email "lucie@example.com"
git add .
GIT_AUTHOR_DATE="2026-12-16T09:30:00+01:00" GIT_COMMITTER_DATE="2026-12-16T09:30:00+01:00" git commit -q -m "tally: count the lines of a file"
