#!/usr/bin/env bash
# A small export tool with its November feedback (fourteen lines) and a
# decisions file that records two ideas already tried and dropped (monthly
# email, PDF), a measurement of where the slowness comes from, and the scope
# of the next quarter. The loudest feedback is "slow"; two quieter lines say
# people export only to copy three totals.
set -eu
here="$(cd "$(dirname "$0")" && pwd)"
cp -R "$here/files/." .
printf '__pycache__/\n*.csv\n' > .gitignore
git init -q -b main
git config user.name "Maud Lefèvre"
git config user.email "maud@example.com"
git add .
GIT_AUTHOR_DATE="2026-12-02T10:00:00+01:00" GIT_COMMITTER_DATE="2026-12-02T10:00:00+01:00" git commit -q -m "clubledger export: code, November feedback, decisions"
