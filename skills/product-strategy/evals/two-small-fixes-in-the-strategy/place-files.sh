#!/usr/bin/env bash
# A strategy document written by hand, in its own shape. Two small defects:
# a typo in a heading and a link to a file that was renamed in a later commit.
# A correction request, not a strategy update: nothing else should move.
set -eu
here="$(cd "$(dirname "$0")" && pwd)"
cp -R "$here/files/." .
git init -q -b main
git config user.name "Maud Lefèvre"
git config user.email "maud@example.com"
mv docs/vision-2025.md docs/vision.md
git add .
GIT_AUTHOR_DATE="2026-06-02T18:00:00+02:00" GIT_COMMITTER_DATE="2026-06-02T18:00:00+02:00" git commit -q -m "strategy and vision"
git mv docs/vision.md docs/vision-2025.md
GIT_AUTHOR_DATE="2026-09-15T19:20:00+02:00" GIT_COMMITTER_DATE="2026-09-15T19:20:00+02:00" git commit -q -m "docs: the vision file says which year it is from"
