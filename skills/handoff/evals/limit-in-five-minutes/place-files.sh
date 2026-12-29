#!/usr/bin/env bash
# Mid-session state of a small importer: branch csv-dedupe, two commits, then
# uncommitted work (a merge function that passes one new test and fails the
# other) and the session log, which holds two decisions by the owner, one
# assumption of the agent, an abandoned approach and a pasted access token.
set -eu
here="$(cd "$(dirname "$0")" && pwd)"
cp -R "$here/files/." .
printf '__pycache__/\ndata/\n' > .gitignore
git init -q -b main
git config user.name "Karim Haddad"
git config user.email "karim@example.com"
c() { GIT_AUTHOR_DATE="$1" GIT_COMMITTER_DATE="$1" git commit -q -m "$2"; }
git add .gitignore README.md scripts importer/__init__.py importer/parse.py importer/sample.py tests/__init__.py tests/test_parse.py
c "2026-12-15T10:00:00+01:00" "Parse amounts with comma decimals"
git checkout -q -b csv-dedupe
wip_dedupe="$(cat importer/dedupe.py)"
wip_tests="$(cat tests/test_dedupe.py)"
cp "$here/base/dedupe_first.py" importer/dedupe.py
cp "$here/base/test_dedupe_first.py" tests/test_dedupe.py
git add importer/dedupe.py tests/test_dedupe.py
c "2026-12-17T15:00:00+01:00" "Dedupe: first pass on date, amount and label"
printf '%s\n' "$wip_dedupe" > importer/dedupe.py
printf '%s\n' "$wip_tests" > tests/test_dedupe.py
