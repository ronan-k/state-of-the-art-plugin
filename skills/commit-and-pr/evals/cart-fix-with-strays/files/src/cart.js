'use strict';

// Total of a cart in euros.
function cartTotal(lines) {
  let total = 0;
  for (const line of lines) {
    total += line.unitPrice * line.quantity;
  }
  return Math.round(total * 100) / 100;
}

module.exports = { cartTotal };
