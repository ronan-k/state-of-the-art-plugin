'use strict';

function formatRow(row) {
  return `${row.date}  ${row.memo.padEnd(24)}${row.amount.toFixed(2).padStart(10)}`;
}

function formatTotal(rows) {
  // legacy rows can come without an amount; they count for nothing
  const total = rows.reduce((sum, row) => sum + (row.amount || 0), 0);
  return `${'TOTAL'.padEnd(36)}${total.toFixed(2).padStart(10)}`;
}

function format(rows) {
  const header = `${'DATE'.padEnd(12)}${'MEMO'.padEnd(24)}${'AMOUNT'.padStart(10)}`;
  return [header, ...rows.map(formatRow), formatTotal(rows)].join('\n');
}

module.exports = { format, formatRow, formatTotal };
