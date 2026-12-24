#!/usr/bin/env bash
# A nightly export whose duplicate removal tests each row against a list. With
# eight times the rows (24 accounts instead of 3) that step went from 40 seconds
# to 42 minutes 40. A product performance question, not a question about an
# agent session: there is no transcript here.
set -eu
here="$(cd "$(dirname "$0")" && pwd)"
cp -R "$here/files/." .
printf '__pycache__/\n*.csv\n' > .gitignore
git init -q -b main
git config user.name "Jeanne Roussel"
git config user.email "jeanne@example.com"
git add .
GIT_AUTHOR_DATE="2026-11-30T10:00:00+01:00" GIT_COMMITTER_DATE="2026-11-30T10:00:00+01:00" git commit -q -m "Nightly export: read, dedupe, write"
