'use strict';

// Writes an amount with two decimals.
function formatAmount(amount, locale) {
  return Number(amount).toFixed(2);
}

function quoteField(value, separator) {
  const text = String(value);
  if (text.includes(separator) || text.includes('"') || text.includes('\n')) {
    return '"' + text.replace(/"/g, '""') + '"';
  }
  return text;
}

module.exports = { formatAmount, quoteField };
