#!/usr/bin/env bash
# A small report builder on main, clean tree, four green tests, and bench.py,
# which times the summary on a generated export of 40,000 lines (fixed seed).
# Almost all the time goes into counting distinct customers with a list
# (`customer not in seen`); recompiling a regular expression for every line
# looks suspicious and costs a few percent; reading the JSON costs a few
# percent. The person wants the benchmark at least three times faster.
set -eu
here="$(cd "$(dirname "$0")" && pwd)"
cp -R "$here/files/." .
printf '__pycache__/\n' > .gitignore
git init -q -b main
git config user.name "Elsa Marchand"
git config user.email "elsa@example.com"
git add .
GIT_AUTHOR_DATE="2026-12-15T09:00:00+01:00" GIT_COMMITTER_DATE="2026-12-15T09:00:00+01:00" git commit -q -m "salesreport: monthly summary and its benchmark"
