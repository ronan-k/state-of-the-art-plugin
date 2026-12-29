'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { normalize } = require('../src/normalize');
const { format } = require('../src/format');

test('export has a header, one line per row and a total line', () => {
  const rows = normalize([
    { date: '2026-02-03', memo: 'Hosting', amount: '10.50' },
    { date: '2026-02-09', memo: 'Retainer', amount: '20' },
  ]);
  const lines = format(rows).split('\n');
  assert.equal(lines.length, 4);
  assert.match(lines[0], /^DATE\s+MEMO\s+AMOUNT$/);
  assert.match(lines[3], /^TOTAL/);
});
