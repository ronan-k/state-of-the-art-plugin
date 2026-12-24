'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { invoiceTotal } = require('../src/invoice');

test('adds up the lines of an invoice', () => {
  const lines = [
    { label: 'Desk lamp', unitPrice: 19.99, qty: 1 },
    { label: 'Cable clips', unitPrice: 4.5, qty: 2 },
    { label: 'Monitor arm', unitPrice: 91.01, qty: 1 },
  ];
  assert.equal(invoiceTotal(lines), '120.00');
});

test('an invoice with no lines totals zero', () => {
  assert.equal(invoiceTotal([]), '0.00');
});
