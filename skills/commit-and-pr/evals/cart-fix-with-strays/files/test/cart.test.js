'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { cartTotal } = require('../src/cart');

test('total of two lines', () => {
  assert.equal(cartTotal([{ unitPrice: 2.5, quantity: 2 }, { unitPrice: 1, quantity: 3 }]), 8);
});
