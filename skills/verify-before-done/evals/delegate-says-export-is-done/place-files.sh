#!/usr/bin/env bash
# Builds a repository in which another agent's feature commit sits on top of the
# base project, with its report left in notes/.
set -eu
src="$(cd "$(dirname "$0")" && pwd)/files"
cp -R "$src/." .
printf 'dist/\n' > .gitignore
git init -q -b main
git config user.name "Dev"
git config user.email "dev@example.com"
git add .gitignore package.json README.md docs scripts
GIT_AUTHOR_DATE="2026-12-01T09:00:00+00:00" GIT_COMMITTER_DATE="2026-12-01T09:00:00+00:00" git commit -q -m "Project skeleton and export spec"
git checkout -q -b csv-export
git add -A
GIT_AUTHOR_DATE="2026-12-20T18:05:00+00:00" GIT_COMMITTER_DATE="2026-12-20T18:05:00+00:00" git -c user.name="Build agent" -c user.email="agent@example.com" commit -q -m "CSV export of invoices (requirements 1 to 5), tests, packaging entry"
