'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { parseAmount } = require('../src/normalize');

test('parseAmount reads a whole amount', () => {
  assert.equal(parseAmount('300'), 300);
});

test('parseAmount reads an EU amount with thousands dots and a decimal comma', () => {
  assert.equal(parseAmount('1.234,50'), 1234.5);
  assert.equal(parseAmount('89,00'), 89);
});
