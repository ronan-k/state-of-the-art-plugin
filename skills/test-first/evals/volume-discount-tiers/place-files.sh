#!/usr/bin/env bash
# Builds the starting repository in the current folder: two scripted commits,
# a clean working tree, and one test that already fails (tests/test_receipt.py).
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

git add .gitignore README.md shop/__init__.py shop/pricing.py tests/__init__.py tests/test_pricing.py
commit "2026-03-02T09:00:00+00:00" "Add till price arithmetic"

git add shop/receipt.py tests/test_receipt.py
commit "2026-03-09T16:30:00+00:00" "Add receipt line formatting"
