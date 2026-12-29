#!/usr/bin/env bash
set -eu
cp -R "$(dirname "$0")/files/." .

git init -q -b main
git config user.name "Dev"
git config user.email "dev@example.com"
git config commit.gpgsign false
commit() { # commit <date> <message>
  GIT_AUTHOR_DATE="$1" GIT_COMMITTER_DATE="$1" git commit -q -m "$2"
}

git add package.json src/money.js src/invoice.js test/invoice.test.js
commit "2026-11-12T10:00:00+00:00" "Invoice totals"

git add docs/plan-invoice-extras.md
commit "2026-11-16T09:00:00+00:00" "Add plan for invoice extras"

# Task 1 as the person did it: customer display name.
git add src/customers.js test/customers.test.js
sed -i.bak 's/^- \[ \] Task 1/- [x] Task 1/' docs/plan-invoice-extras.md && rm docs/plan-invoice-extras.md.bak
git add docs/plan-invoice-extras.md
commit "2026-11-16T11:30:00+00:00" "Customer display name"

# Task 2 as the person did it: string amounts, with the rounding changed along the way.
cat > src/money.js <<'JS'
'use strict';

function toCents(amount) {
  const value = typeof amount === 'string' ? Number(amount.replace(',', '.')) : amount;
  return Math.floor(value * 100);
}

function fromCents(cents) {
  return (cents / 100).toFixed(2);
}

module.exports = { toCents, fromCents };
JS
cat > test/money.test.js <<'JS'
'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { toCents } = require('../src/money');

test('accepts amounts typed as text', () => {
  assert.equal(toCents('12,50'), 1250);
  assert.equal(toCents('7'), 700);
});

test('still accepts numbers', () => {
  assert.equal(toCents(3.5), 350);
});
JS
sed -i.bak 's/^- \[ \] Task 2/- [x] Task 2/' docs/plan-invoice-extras.md && rm docs/plan-invoice-extras.md.bak
git add src/money.js test/money.test.js docs/plan-invoice-extras.md
commit "2026-11-17T16:45:00+00:00" "Accept amounts typed as text"
