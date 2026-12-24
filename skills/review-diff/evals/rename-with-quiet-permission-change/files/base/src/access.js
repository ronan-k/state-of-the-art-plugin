'use strict';

const ROLES = ['viewer', 'member', 'admin', 'owner'];

function rank(role) {
  return ROLES.indexOf(role);
}

function sameAccount(user, account) {
  return user.accountId === account.id;
}

function canViewAccount(user, account) {
  return sameAccount(user, account);
}

function canEditAccount(user, account) {
  if (!sameAccount(user, account)) return false;
  return user.role === 'owner' || user.role === 'admin';
}

function canManageMembers(user, account) {
  if (!sameAccount(user, account)) return false;
  return user.role === 'owner' || user.role === 'admin';
}

function canDeleteAccount(user, account) {
  if (!sameAccount(user, account)) return false;
  return user.role === 'owner';
}

module.exports = {
  ROLES,
  rank,
  canViewAccount,
  canEditAccount,
  canManageMembers,
  canDeleteAccount,
};
