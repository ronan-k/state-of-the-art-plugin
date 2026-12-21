'use strict';

const { toCents, fromCents } = require('./money');

function invoiceTotal(lines) {
  let cents = 0;
  for (const line of lines) {
    cents += toCents(line.unitPrice) * line.qty;
  }
  return fromCents(cents);
}

module.exports = { invoiceTotal };
