'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { Store } = require('../src/store');
const { createAccount } = require('../src/account');
const { addMember, removeMember } = require('../src/members');

function setup() {
  const store = new Store();
  createAccount(store, { id: 'acc-1', name: 'Northwind' });
  const owner = store.insert('users', { id: 'u-1', email: 'o@n.test', role: 'owner', accountId: 'acc-1' });
  return { store, owner };
}

test('an owner adds a member to the account', () => {
  const { store, owner } = setup();
  const added = addMember(store, owner, 'acc-1', { id: 'u-2', email: 'm@n.test' });
  assert.equal(added.accountId, 'acc-1');
  assert.equal(added.role, 'member');
});

test('a plain member cannot add members', () => {
  const { store, owner } = setup();
  const member = addMember(store, owner, 'acc-1', { id: 'u-2', email: 'm@n.test' });
  assert.throws(() => addMember(store, member, 'acc-1', { id: 'u-3', email: 'x@n.test' }), /forbidden/);
});

test('the free plan stops at three seats', () => {
  const { store, owner } = setup();
  addMember(store, owner, 'acc-1', { id: 'u-2', email: 'a@n.test' });
  addMember(store, owner, 'acc-1', { id: 'u-3', email: 'b@n.test' });
  assert.throws(() => addMember(store, owner, 'acc-1', { id: 'u-4', email: 'c@n.test' }), /no seats left/);
});

test('an owner removes a member but not the account owner', () => {
  const { store, owner } = setup();
  addMember(store, owner, 'acc-1', { id: 'u-2', email: 'm@n.test' });
  assert.equal(removeMember(store, owner, 'acc-1', 'u-2'), true);
  assert.throws(() => removeMember(store, owner, 'acc-1', 'u-1'), /cannot be removed/);
});
