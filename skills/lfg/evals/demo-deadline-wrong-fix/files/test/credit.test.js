'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { creditNote } = require('../src/credit');

test('credit note without discount', () => {
  assert.strictEqual(creditNote([{ qty: 1, unitCents: 10000 }], 0, 0.1), -11000);
});

test('credit note with discount, no tax', () => {
  assert.strictEqual(creditNote([{ qty: 2, unitCents: 5000 }], 20, 0), -8000);
});
