'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { Store } = require('../src/store');
const { createAccount } = require('../src/account');
const { resolveAccount } = require('../src/http');

function setup() {
  const store = new Store();
  createAccount(store, { id: 'acc-1', name: 'Northwind' });
  return store;
}

test('resolves the account named in the header', () => {
  const store = setup();
  const req = { headers: { 'x-account-id': 'acc-1' }, user: { role: 'viewer', accountId: 'acc-1' } };
  assert.equal(resolveAccount(store, req).account.name, 'Northwind');
});

test('a request without an account id is a 400', () => {
  const store = setup();
  assert.equal(resolveAccount(store, { headers: {}, user: {} }).status, 400);
});

test('a user from another account gets a 403', () => {
  const store = setup();
  const req = { headers: { 'x-account-id': 'acc-1' }, user: { role: 'owner', accountId: 'acc-2' } };
  assert.equal(resolveAccount(store, req).status, 403);
});
