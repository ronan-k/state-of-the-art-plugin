'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { Store } = require('../src/store');
const { createWorkspace } = require('../src/workspace');
const { resolveWorkspace } = require('../src/http');

function setup() {
  const store = new Store();
  createWorkspace(store, { id: 'acc-1', name: 'Northwind' });
  return store;
}

test('resolves the workspace named in the header', () => {
  const store = setup();
  const req = { headers: { 'x-workspace-id': 'acc-1' }, user: { role: 'viewer', workspaceId: 'acc-1' } };
  assert.equal(resolveWorkspace(store, req).workspace.name, 'Northwind');
});

test('still accepts the old header name from older mobile clients', () => {
  const store = setup();
  const req = { headers: { 'x-account-id': 'acc-1' }, user: { role: 'viewer', workspaceId: 'acc-1' } };
  assert.equal(resolveWorkspace(store, req).workspace.name, 'Northwind');
});

test('a request without a workspace id is a 400', () => {
  const store = setup();
  assert.equal(resolveWorkspace(store, { headers: {}, user: {} }).status, 400);
});

test('a user from another workspace gets a 403', () => {
  const store = setup();
  const req = { headers: { 'x-workspace-id': 'acc-1' }, user: { role: 'owner', workspaceId: 'acc-2' } };
  assert.equal(resolveWorkspace(store, req).status, 403);
});
