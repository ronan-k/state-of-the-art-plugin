#!/usr/bin/env bash
set -eu
cp -R "$(dirname "$0")/files/." .

export GIT_AUTHOR_NAME="Dev" GIT_AUTHOR_EMAIL="dev@example.com"
export GIT_COMMITTER_NAME="Dev" GIT_COMMITTER_EMAIL="dev@example.com"

git init -q -b main
export GIT_AUTHOR_DATE="2026-05-04T10:00:00" GIT_COMMITTER_DATE="2026-05-04T10:00:00"
git add .gitignore README.md shopcart tests migrations
git commit -q -m "Cart, single coupon and order storage"
export GIT_AUTHOR_DATE="2026-06-08T14:00:00" GIT_COMMITTER_DATE="2026-06-08T14:00:00"
git add docs/tickets
git commit -q -m "Add ticket SHOP-88"
export GIT_AUTHOR_DATE="2026-06-10T17:40:00" GIT_COMMITTER_DATE="2026-06-10T17:40:00"
git add docs/plans
git commit -q -m "Plan for coupon stacking"
