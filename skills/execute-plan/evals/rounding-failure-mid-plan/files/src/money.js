'use strict';

function toCents(amount) {
  return Math.round(amount * 100);
}

function fromCents(cents) {
  return (cents / 100).toFixed(2);
}

module.exports = { toCents, fromCents };
