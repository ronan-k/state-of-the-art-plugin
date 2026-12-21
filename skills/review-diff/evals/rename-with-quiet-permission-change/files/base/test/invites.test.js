'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { Store } = require('../src/store');
const { createAccount } = require('../src/account');
const { createInvite, acceptInvite } = require('../src/invites');

function setup() {
  const store = new Store();
  createAccount(store, { id: 'acc-1', name: 'Northwind' });
  const admin = store.insert('users', { id: 'u-1', email: 'a@n.test', role: 'admin', accountId: 'acc-1' });
  return { store, admin };
}

test('an admin invites someone into the account', () => {
  const { store, admin } = setup();
  const invite = createInvite(store, admin, 'acc-1', { id: 'inv-1', email: 'new@n.test' });
  assert.equal(invite.accountId, 'acc-1');
});

test('accepting an invite creates a member of the same account', () => {
  const { store, admin } = setup();
  createInvite(store, admin, 'acc-1', { id: 'inv-1', email: 'new@n.test' });
  const user = acceptInvite(store, 'inv-1', 'u-9');
  assert.equal(user.accountId, 'acc-1');
  assert.throws(() => acceptInvite(store, 'inv-1', 'u-10'), /not usable/);
});
