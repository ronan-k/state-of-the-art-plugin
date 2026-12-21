'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { RATES, priceFor } = require('../src/pricing');

test('every session type has its price', () => {
  for (const type of Object.keys(RATES)) {
    assert.equal(priceFor(type), RATES[type]);
  }
});

test('there are three session types', () => {
  assert.equal(Object.keys(RATES).length, 3);
});

test('rejects an unknown session type', () => {
  assert.throws(() => priceFor('raku'), /unknown session type/);
});
