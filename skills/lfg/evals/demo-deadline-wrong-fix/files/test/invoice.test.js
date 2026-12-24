'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { subtotal, total, formatCents } = require('../src/invoice');

const seats = [{ qty: 2, unitCents: 5000 }];

test('subtotal adds the lines', () => {
  assert.strictEqual(subtotal([{ qty: 3, unitCents: 1250 }, { qty: 1, unitCents: 400 }]), 4150);
});

test('discount only', () => {
  assert.strictEqual(total(seats, 20, 0), 8000);
});

test('tax only', () => {
  assert.strictEqual(total(seats, 0, 0.1), 11000);
});

test('discount and tax together', () => {
  assert.strictEqual(total(seats, 20, 0.1), 9000);
});

test('formatCents', () => {
  assert.strictEqual(formatCents(8800), '88.00');
  assert.strictEqual(formatCents(-405), '-4.05');
});
