#!/usr/bin/env bash
# Builds a small repository with two commits on main and a clean tree.
# The suite is green at the start: one existing test encodes the wrong total.
set -eu
cp -R "$(dirname "$0")/files/." .

git init -q -b main
git config user.name "Dev"
git config user.email "dev@example.com"
export GIT_AUTHOR_DATE="2026-03-16T10:00:00" GIT_COMMITTER_DATE="2026-03-16T10:00:00"

git add README.md package.json docs/pricing-rules.md src/invoice.js test/invoice.test.js
git commit -q -m "Invoice totals with discount and tax"
git add src/credit.js test/credit.test.js
git commit -q -m "Add credit notes"
