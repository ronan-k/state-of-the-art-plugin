#!/usr/bin/env bash
# Builds a small shop repository: main (two commits, one of them after the
# branch point), feature/coupons (three commits, checked out), one untracked file.
set -eu
SRC="$(cd "$(dirname "$0")" && pwd)/files"

git init -q -b main .
git config user.name "Dev"
git config user.email "dev@example.com"
git config commit.gpgsign false

commit() { # commit <date> <message>
  git add -A
  GIT_AUTHOR_DATE="$1" GIT_COMMITTER_DATE="$1" git commit -q -m "$2"
}

cp -R "$SRC/base/." .
commit "2026-05-04T09:00:00+00:00" "Shop core: totals, shipping, stock, packing slip"

git checkout -q -b feature/coupons
cp -R "$SRC/feature-1/." .
commit "2026-05-11T10:00:00+00:00" "SHOP-212: coupon model, lookup and discount"
cp -R "$SRC/feature-2/." .
commit "2026-05-12T15:30:00+00:00" "SHOP-212: apply coupons in order_total"
cp -R "$SRC/feature-3/." .
commit "2026-05-13T09:10:00+00:00" "Document coupons in the README"

# main moves on after the branch point
git checkout -q main
cp -R "$SRC/main-later/." .
commit "2026-05-12T11:00:00+00:00" "Refuse zero or negative quantities in reserve"

# leave the feature branch checked out, with one file that was never added
git checkout -q feature/coupons
cp -R "$SRC/untracked/." .
