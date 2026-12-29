#!/usr/bin/env bash
# A repository with the importer as it is on main, then the branch under review
# on top of it (thousands separators, blank lines, line numbers in errors).
set -eu
here="$(cd "$(dirname "$0")" && pwd)"
cp -R "$here/files/." .
printf '__pycache__/\n' > .gitignore
feature_importer="$(cat stock/importer.py)"
feature_tests="$(cat tests/test_importer.py)"
cp "$here/base/importer.py" stock/importer.py
cp "$here/base/test_importer.py" tests/test_importer.py
git init -q -b main
git config user.name "Dev"
git config user.email "dev@example.com"
git add .gitignore README.md docs stock tests
GIT_AUTHOR_DATE="2026-11-21T10:00:00+00:00" GIT_COMMITTER_DATE="2026-11-21T10:00:00+00:00" git commit -q -m "Stock import from supplier CSV"
git checkout -q -b import-thousands
printf '%s\n' "$feature_importer" > stock/importer.py
printf '%s\n' "$feature_tests" > tests/test_importer.py
git add stock tests
GIT_AUTHOR_DATE="2026-12-18T15:30:00+00:00" GIT_COMMITTER_DATE="2026-12-18T15:30:00+00:00" git commit -q -m "Import: thousands separators in quantities, blank lines skipped, line numbers in errors"
