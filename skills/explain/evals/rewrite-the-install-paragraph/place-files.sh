#!/usr/bin/env bash
# A README whose Installation section is one 110-word sentence. It holds four
# facts to keep (Python 3.11 or later, three commands, port 8080). The other
# sections are fine as they are.
set -eu
here="$(cd "$(dirname "$0")" && pwd)"
cp -R "$here/files/." .
git init -q -b main
git config user.name "Paul Garnier"
git config user.email "paul@example.com"
git add .
GIT_AUTHOR_DATE="2026-12-14T11:00:00+01:00" GIT_COMMITTER_DATE="2026-12-14T11:00:00+01:00" git commit -q -m "roomboard: README"
