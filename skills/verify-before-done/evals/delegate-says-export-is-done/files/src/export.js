'use strict';
const { formatAmount, quoteField } = require('./format');

const COLUMNS = ['date', 'customer', 'amount'];

function toCsv(rows, options = {}) {
  const separator = options.separator || ';';
  const lines = [COLUMNS.join(separator)];
  for (const row of rows) {
    lines.push([
      quoteField(row.date, separator),
      quoteField(row.customer, separator),
      formatAmount(row.amount, options.locale),
    ].join(separator));
  }
  return lines.join('\n') + '\n';
}

module.exports = { toCsv };
