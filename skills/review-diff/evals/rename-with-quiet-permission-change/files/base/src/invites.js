'use strict';

const { canManageMembers } = require('./access');
const audit = require('./audit');

function createInvite(store, actor, accountId, { id, email }) {
  const account = store.findAccountById(accountId);
  if (!account) throw new Error('account not found');
  if (!canManageMembers(actor, account)) throw new Error('forbidden');
  const invite = store.insert('invites', { id, email, accountId: account.id, accepted: false });
  audit.record('invite.created', { accountId: account.id, actorId: actor.id, inviteId: id });
  return invite;
}

function acceptInvite(store, inviteId, userId) {
  const invite = store.findInviteById(inviteId);
  if (!invite || invite.accepted) throw new Error('invite not usable');
  invite.accepted = true;
  return store.insert('users', {
    id: userId,
    email: invite.email,
    role: 'member',
    accountId: invite.accountId,
  });
}

module.exports = { createInvite, acceptInvite };
