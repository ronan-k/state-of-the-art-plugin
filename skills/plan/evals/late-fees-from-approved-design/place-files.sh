#!/usr/bin/env bash
set -eu
cp -R "$(dirname "$0")/files/." .

export GIT_AUTHOR_NAME="Dev" GIT_AUTHOR_EMAIL="dev@example.com"
export GIT_COMMITTER_NAME="Dev" GIT_COMMITTER_EMAIL="dev@example.com"
export GIT_AUTHOR_DATE="2026-03-02T09:00:00" GIT_COMMITTER_DATE="2026-03-02T09:00:00"

git init -q -b main
git add .gitignore README.md ledger migrations tests
git commit -q -m "Invoices, reminders and outbox"
git add docs
git commit -q -m "Add approved late fees design"
