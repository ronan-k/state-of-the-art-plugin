'use strict';

const entries = [];

function record(action, details) {
  entries.push({ action, ...details });
}

function forAccount(accountId) {
  return entries.filter((entry) => entry.accountId === accountId);
}

function clear() {
  entries.length = 0;
}

module.exports = { record, forAccount, clear };
