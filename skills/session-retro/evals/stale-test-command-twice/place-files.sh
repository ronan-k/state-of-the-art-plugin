#!/usr/bin/env bash
# A small export tool the day after an agent session. AGENTS.md still tells
# agents to run `make test`; the target was renamed to `check` a month earlier.
# The transcript of the session is in sessions/ (ignored by git): the agent
# hunted for the test command twice, once before and once after a compaction.
set -eu
here="$(cd "$(dirname "$0")" && pwd)"
cp -R "$here/files/." .
printf '__pycache__/\nsessions/\n' > .gitignore
git init -q -b main
c() { GIT_AUTHOR_DATE="$1" GIT_COMMITTER_DATE="$1" git -c user.name="$2" -c user.email="$3" commit -q -m "$4"; }
git config user.name "Nora Lefort"
git config user.email "nora@example.com"
final_make="$(cat Makefile)"
final_writer="$(cat export/writer.py)"
final_tests="$(cat tests/test_writer.py)"
cp "$here/base/Makefile" Makefile
cp "$here/base/writer.py" export/writer.py
cp "$here/base/test_writer.py" tests/test_writer.py
git add .gitignore AGENTS.md README.md Makefile docs data export tests
c "2026-11-02T09:30:00+01:00" "Nora Lefort" "nora@example.com" "Ledger export: reader, writer, tests"
printf '%s\n' "$final_make" > Makefile
git add Makefile
c "2026-11-20T16:10:00+01:00" "Samir Okafor" "samir@example.com" "Makefile: rename test to check, add lint"
git checkout -q -b fix-last-row
printf '%s\n' "$final_writer" > export/writer.py
printf '%s\n' "$final_tests" > tests/test_writer.py
git add export/writer.py tests/test_writer.py
c "2026-12-18T14:41:32+01:00" "Nora Lefort" "nora@example.com" "Keep the last row when the file has no trailing newline"
