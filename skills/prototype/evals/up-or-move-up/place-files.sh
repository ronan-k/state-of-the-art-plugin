#!/usr/bin/env bash
# The same app. A wording question that looks like a choice between two
# options, but the repository already settles it: the wording guide asks for a
# verb and its object, and the existing buttons say "Add task" and "Delete
# task". The right amount of work is reading two files and answering in a few
# lines; a mock-up of both labels, or building the buttons, is too much.
set -eu
here="$(cd "$(dirname "$0")" && pwd)"
cp -R "$here/files/." .
git init -q -b main
git config user.name "Idris Bello"
git config user.email "idris@example.com"
git add .
GIT_AUTHOR_DATE="2026-12-17T15:40:00+01:00" GIT_COMMITTER_DATE="2026-12-17T15:40:00+01:00" git commit -q -m "tasklist: add, delete, mark done; decisions and wording guide"
