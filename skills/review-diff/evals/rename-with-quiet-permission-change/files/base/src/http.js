'use strict';

const { canViewAccount } = require('./access');

function accountIdFrom(req) {
  return req.headers['x-account-id'] || null;
}

// Resolves the account a request is about and checks the caller may see it.
function resolveAccount(store, req) {
  const accountId = accountIdFrom(req);
  if (!accountId) return { status: 400, error: 'missing account id' };
  const account = store.findAccountById(accountId);
  if (!account) return { status: 404, error: 'account not found' };
  if (!canViewAccount(req.user, account)) return { status: 403, error: 'forbidden' };
  return { status: 200, account };
}

module.exports = { accountIdFrom, resolveAccount };
