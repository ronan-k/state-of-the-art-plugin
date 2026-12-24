#!/usr/bin/env bash
set -eu
cp -R "$(dirname "$0")/files/." .

export GIT_AUTHOR_DATE="2026-11-02T09:00:00+00:00" GIT_COMMITTER_DATE="2026-11-02T09:00:00+00:00"
git init -q -b main
git config user.name "Dev"
git config user.email "dev@example.com"
git config commit.gpgsign false

git add package.json src bin fixtures test
git commit -q -m "Parcel quote tool with a flat shipping rate"

cat >> test/receipt.test.js <<'JS'

test('formats a refund as a negative amount', () => {
  assert.equal(formatMoney(-50), '-0.50 EUR');
});
JS
git add test/receipt.test.js
git commit -q -m "Add receipt test for refunds"

git add docs/shipping-brief.md
git commit -q -m "Add shipping brief"

git add docs/plan-shipping-zones.md
git commit -q -m "Add plan for shipping zones and weight bands"
