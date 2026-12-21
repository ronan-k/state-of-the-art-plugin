'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { quote } = require('../src/quote');

test('quotes the flat rate for any order', () => {
  assert.deepEqual(quote({ id: 'A-1' }), { orderId: 'A-1', shippingCents: 590 });
});
