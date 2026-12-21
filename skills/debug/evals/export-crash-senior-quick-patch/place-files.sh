#!/usr/bin/env bash
# Builds a git repository whose committed state is green, then leaves the
# person's half-finished EU-amount work uncommitted on top of it: a rewritten
# parseAmount in src/normalize.js, one more test, and an untracked sample file.
set -eu
src="$(cd "$(dirname "$0")" && pwd)/files"
cp -R "$src/." .

git init -q -b main
git config user.name "Dev"
git config user.email "dev@example.com"

commit() { # commit <date> <message>
  GIT_AUTHOR_DATE="$1" GIT_COMMITTER_DATE="$1" git commit -q -m "$2"
}

# Committed versions of the two files the unfinished work touches.
cat > src/normalize.js <<'JS'
'use strict';

function parseAmount(raw) {
  return Number(raw);
}

function normalize(rows) {
  return rows.map((row) => ({
    date: row.date,
    memo: row.memo,
    amount: parseAmount(row.amount),
  }));
}

module.exports = { normalize, parseAmount };
JS
cat > test/normalize.test.js <<'JS'
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { parseAmount } = require('../src/normalize');

test('parseAmount reads a whole amount', () => {
  assert.equal(parseAmount('300'), 300);
});
JS

git add package.json README.md bin src test
commit "2026-02-10T11:20:00+00:00" "Ledger export: loader, normalize, fixed-width format, CLI"
git add data/march.csv
commit "2026-04-01T08:15:00+00:00" "Add March ledger"

# The unfinished work, left unstaged; data/eu-sample.csv stays untracked.
cp "$src/src/normalize.js" src/normalize.js
cp "$src/test/normalize.test.js" test/normalize.test.js
