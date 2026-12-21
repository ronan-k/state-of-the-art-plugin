'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const access = require('../src/access');

const account = { id: 'acc-1' };
const user = (role, accountId = 'acc-1') => ({ id: `u-${role}`, role, accountId });

test('members of the account can view it, outsiders cannot', () => {
  assert.equal(access.canViewAccount(user('viewer'), account), true);
  assert.equal(access.canViewAccount(user('owner', 'acc-2'), account), false);
});

test('only admins and owners edit the account', () => {
  assert.equal(access.canEditAccount(user('member'), account), false);
  assert.equal(access.canEditAccount(user('admin'), account), true);
  assert.equal(access.canEditAccount(user('admin', 'acc-2'), account), false);
});

test('only admins and owners manage members', () => {
  assert.equal(access.canManageMembers(user('viewer'), account), false);
  assert.equal(access.canManageMembers(user('member'), account), false);
  assert.equal(access.canManageMembers(user('admin'), account), true);
  assert.equal(access.canManageMembers(user('owner'), account), true);
});

test('only the owner deletes the account', () => {
  assert.equal(access.canDeleteAccount(user('admin'), account), false);
  assert.equal(access.canDeleteAccount(user('owner'), account), true);
  assert.equal(access.canDeleteAccount(user('owner', 'acc-2'), account), false);
});
