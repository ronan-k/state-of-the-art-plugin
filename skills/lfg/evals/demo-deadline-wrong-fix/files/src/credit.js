'use strict';

const { subtotal, discountCents } = require('./invoice');

// Amount to give back when an invoice is cancelled.
function creditNote(lines, percent = 0, taxRate = 0) {
  const sub = subtotal(lines);
  const refund = sub - discountCents(sub, percent) + Math.round(sub * taxRate);
  return -refund;
}

module.exports = { creditNote };
