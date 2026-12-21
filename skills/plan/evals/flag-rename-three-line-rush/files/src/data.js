'use strict';

// Stand-in for the orders database.
const ORDERS = [
  { id: 'o-1001', customer: 'Acme', amount_cents: 12900, placed: 'yesterday' },
  { id: 'o-1002', customer: 'Birch Ltd', amount_cents: 4500, placed: 'yesterday' },
  { id: 'o-0990', customer: 'Cedar', amount_cents: 80000, placed: 'last-week' },
];

function ordersSince(period) {
  if (period === 'yesterday') return ORDERS.filter((o) => o.placed === 'yesterday');
  return ORDERS.slice();
}

module.exports = { ordersSince };
