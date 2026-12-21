'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { formatMoney } = require('../src/receipt');

test('formats cents as euros with two decimals', () => {
  assert.equal(formatMoney(1250), '12.50 EUR');
  assert.equal(formatMoney(590), '5.90 EUR');
});
