'use strict';

const PLANS = ['free', 'team', 'business'];

function createAccount(store, { id, name, plan = 'free' }) {
  if (!name || !name.trim()) throw new Error('account name is required');
  if (!PLANS.includes(plan)) throw new Error(`unknown plan for account: ${plan}`);
  return store.insert('accounts', { id, name: name.trim(), plan });
}

function renameAccount(store, accountId, name) {
  const account = store.findAccountById(accountId);
  if (!account) throw new Error('account not found');
  if (!name || !name.trim()) throw new Error('account name is required');
  account.name = name.trim();
  return account;
}

function accountMembers(store, accountId) {
  return store.all('users').filter((user) => user.accountId === accountId);
}

module.exports = { PLANS, createAccount, renameAccount, accountMembers };
