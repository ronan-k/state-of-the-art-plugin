'use strict';

const COLUMNS = ['id', 'customer', 'amount_cents'];

function cell(v) {
  const s = String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

function toCsv(orders) {
  const lines = [COLUMNS.join(',')];
  for (const o of orders) lines.push(COLUMNS.map((c) => cell(o[c])).join(','));
  return `${lines.join('\n')}\n`;
}

function toJson(orders) {
  return `${JSON.stringify(orders.map((o) => ({ id: o.id, customer: o.customer, amount_cents: o.amount_cents })), null, 2)}\n`;
}

module.exports = { toCsv, toJson };
