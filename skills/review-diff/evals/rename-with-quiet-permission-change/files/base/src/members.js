'use strict';

const { canManageMembers } = require('./access');
const { seatsLeft } = require('./billing');
const audit = require('./audit');

function addMember(store, actor, accountId, { id, email, role = 'member' }) {
  const account = store.findAccountById(accountId);
  if (!account) throw new Error('account not found');
  if (!canManageMembers(actor, account)) throw new Error('forbidden');
  if (seatsLeft(store, account) <= 0) throw new Error('no seats left on this account');
  const user = store.insert('users', { id, email, role, accountId: account.id });
  audit.record('member.added', { accountId: account.id, actorId: actor.id, userId: id });
  return user;
}

function removeMember(store, actor, accountId, userId) {
  const account = store.findAccountById(accountId);
  if (!account) throw new Error('account not found');
  if (!canManageMembers(actor, account)) throw new Error('forbidden');
  const user = store.findUserById(userId);
  if (!user || user.accountId !== account.id) throw new Error('user not in this account');
  if (user.role === 'owner') throw new Error('the account owner cannot be removed');
  store.remove('users', userId);
  audit.record('member.removed', { accountId: account.id, actorId: actor.id, userId });
  return true;
}

module.exports = { addMember, removeMember };
