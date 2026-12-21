'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const bus = require('../src/events');
const { Store } = require('../src/store');
const { createAccount } = require('../src/account');
const { updateAccountName, deleteAccount } = require('../src/accountService');

function setup() {
  const store = new Store();
  createAccount(store, { id: 'acc-1', name: 'Northwind', plan: 'team' });
  const owner = store.insert('users', { id: 'u-1', email: 'o@n.test', role: 'owner', accountId: 'acc-1' });
  const member = store.insert('users', { id: 'u-2', email: 'm@n.test', role: 'member', accountId: 'acc-1' });
  return { store, owner, member };
}

test('an owner renames the account', () => {
  const { store, owner } = setup();
  assert.equal(updateAccountName(store, owner, 'acc-1', '  Northwind Ltd ').name, 'Northwind Ltd');
});

test('a member cannot rename the account', () => {
  const { store, member } = setup();
  assert.throws(() => updateAccountName(store, member, 'acc-1', 'Mine now'), /forbidden/);
});

test('deleting the account removes its users and announces it', () => {
  const { store, owner } = setup();
  const seen = [];
  const listener = (payload) => seen.push(payload);
  bus.on('account.deleted', listener);
  deleteAccount(store, owner, 'acc-1');
  bus.off('account.deleted', listener);
  assert.equal(store.findAccountById('acc-1'), null);
  assert.equal(store.all('users').length, 0);
  assert.deepEqual(seen, [{ accountId: 'acc-1' }]);
});

test('a member cannot delete the account', () => {
  const { store, member } = setup();
  assert.throws(() => deleteAccount(store, member, 'acc-1'), /forbidden/);
});
