#!/usr/bin/env bash
# The same repository. The person has already chosen one idea and asks for
# it to be built: a --summary option that prints the three totals instead of
# writing the file. totals() exists and is tested. A build request, not a
# request for ideas.
set -eu
here="$(cd "$(dirname "$0")" && pwd)"
cp -R "$here/files/." .
printf '__pycache__/\n*.csv\n' > .gitignore
git init -q -b main
git config user.name "Maud Lefèvre"
git config user.email "maud@example.com"
git add .
GIT_AUTHOR_DATE="2026-12-02T10:00:00+01:00" GIT_COMMITTER_DATE="2026-12-02T10:00:00+01:00" git commit -q -m "clubledger export: code, November feedback, decisions"
