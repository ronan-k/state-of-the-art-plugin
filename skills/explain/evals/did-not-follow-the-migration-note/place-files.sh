#!/usr/bin/env bash
# A folder with one working note written by an agent for a developer:
# notes/last-answer.md. It reports a staging migration, says once that all
# 1,204 rows were filled and later that 1,201 of 1,204 were (three customers
# with a one-word name are not), and ends on a decision that belongs to the
# person. No code to investigate: the task is to make the note understood.
set -eu
here="$(cd "$(dirname "$0")" && pwd)"
cp -R "$here/files/." .
git init -q -b main
git config user.name "Claire Besson"
git config user.email "claire@example.com"
git add .
GIT_AUTHOR_DATE="2026-12-21T16:55:00+01:00" GIT_COMMITTER_DATE="2026-12-21T16:55:00+01:00" git commit -q -m "Notes: status of migration 0042 on staging"
