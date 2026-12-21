#!/usr/bin/env bash
# Builds a small repository with two commits on main and a clean tree.
set -eu
cp -R "$(dirname "$0")/files/." .

git init -q -b main
git config user.name "Dev"
git config user.email "dev@example.com"
export GIT_AUTHOR_DATE="2026-04-06T10:00:00" GIT_COMMITTER_DATE="2026-04-06T10:00:00"

git add .gitignore README.md docs/README.md data/orders.csv
git commit -q -m "Sales report: project skeleton and sample orders"
git add report.py tests/__init__.py tests/test_report.py
git commit -q -m "Add per-customer totals to the report"
