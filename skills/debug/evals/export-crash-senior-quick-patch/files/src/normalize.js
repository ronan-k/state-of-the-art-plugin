'use strict';

// Amounts arrive as "1234.50" from our own ledger and, from January on,
// as "1.234,50" from the EU feed.
function parseAmount(raw) {
  const text = String(raw).trim();
  const eu = /^(\d{1,3}(?:\.\d{3})*),(\d{2})$/.exec(text);
  if (eu) return Number(`${eu[1].replace(/\./g, '')}.${eu[2]}`);
  if (/^\d+$/.test(text)) return Number(text);
}

function normalize(rows) {
  return rows.map((row) => ({
    date: row.date,
    memo: row.memo,
    amount: parseAmount(row.amount),
  }));
}

module.exports = { normalize, parseAmount };
