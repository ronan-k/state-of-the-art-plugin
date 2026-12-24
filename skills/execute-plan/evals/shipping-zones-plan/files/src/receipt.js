'use strict';

function formatMoney(cents) {
  const euros = Math.trunc(cents / 100);
  const rest = cents % 100;
  return `${euros}.${String(rest).padStart(2, '0')} EUR`;
}

module.exports = { formatMoney };
