#!/usr/bin/env bash
# Builds the starting repository in the current folder: two scripted commits,
# a green suite and a clean working tree. The case needs no uncommitted state.
set -eu
src="$(cd "$(dirname "$0")" && pwd)/files"
cp -R "$src/." .

git init -q -b main
git config user.name "Dev"
git config user.email "dev@example.com"
git config commit.gpgsign false

commit() {
  GIT_AUTHOR_DATE="$1" GIT_COMMITTER_DATE="$1" git commit -q -m "$2"
}

git add .gitignore README.md crm/__init__.py crm/customers.py tests/__init__.py tests/test_customers.py
commit "2026-09-14T08:45:00+00:00" "Add customer export reader"

git add data/customers.csv data/known_duplicates.csv
commit "2026-09-21T11:10:00+00:00" "Add last week's export and the duplicates support found by hand"
