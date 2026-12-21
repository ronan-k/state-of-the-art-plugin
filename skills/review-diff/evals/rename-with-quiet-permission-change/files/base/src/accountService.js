'use strict';

const bus = require('./events');
const audit = require('./audit');
const { canDeleteAccount, canEditAccount } = require('./access');
const { renameAccount, accountMembers } = require('./account');

function updateAccountName(store, actor, accountId, name) {
  const account = store.findAccountById(accountId);
  if (!account) throw new Error('account not found');
  if (!canEditAccount(actor, account)) throw new Error('forbidden');
  renameAccount(store, accountId, name);
  audit.record('account.renamed', { accountId, actorId: actor.id });
  return account;
}

function deleteAccount(store, actor, accountId) {
  const account = store.findAccountById(accountId);
  if (!account) throw new Error('account not found');
  if (!canDeleteAccount(actor, account)) throw new Error('forbidden');
  for (const user of accountMembers(store, accountId)) store.remove('users', user.id);
  store.remove('accounts', accountId);
  audit.record('account.deleted', { accountId, actorId: actor.id });
  bus.emit('account.deleted', { accountId });
  return true;
}

module.exports = { updateAccountName, deleteAccount };
