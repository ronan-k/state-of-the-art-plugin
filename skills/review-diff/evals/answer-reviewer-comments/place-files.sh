#!/usr/bin/env bash
# Builds a small export repository: main (one commit) and fix/csv-export-quotes
# (two commits, checked out), plus the reviewer's comments as an untracked file.
set -eu
SRC="$(cd "$(dirname "$0")" && pwd)/files"

git init -q -b main .
git config user.name "Dev"
git config user.email "dev@example.com"
git config commit.gpgsign false

commit() { # commit <date> <message>
  git add -A
  GIT_AUTHOR_DATE="$1" GIT_COMMITTER_DATE="$1" git commit -q -m "$2"
}

cp -R "$SRC/base/." .
commit "2026-10-05T09:00:00+00:00" "Nightly customer export"

git checkout -q -b fix/csv-export-quotes
cp -R "$SRC/branch-1/." .
commit "2026-10-12T14:00:00+00:00" "Quote fields that contain a comma or a line break, refuse unknown columns"
cp -R "$SRC/branch-2/." .
commit "2026-10-13T10:30:00+00:00" "Write the file as Latin-1 for the warehouse importer"

# the reviewer's comments, pasted next to the code and never committed
cp -R "$SRC/untracked/." .
