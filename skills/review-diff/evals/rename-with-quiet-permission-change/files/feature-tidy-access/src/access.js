'use strict';

const ROLES = ['viewer', 'member', 'admin', 'owner'];

function rank(role) {
  return ROLES.indexOf(role);
}

function sameWorkspace(user, workspace) {
  return user.workspaceId === workspace.id;
}

function atLeast(user, role) {
  return rank(user.role) >= rank(role);
}

function canViewWorkspace(user, workspace) {
  return sameWorkspace(user, workspace);
}

function canEditWorkspace(user, workspace) {
  return sameWorkspace(user, workspace) && atLeast(user, 'admin');
}

function canManageMembers(user, workspace) {
  return atLeast(user, 'admin');
}

function canDeleteWorkspace(user, workspace) {
  return sameWorkspace(user, workspace) && user.role === 'owner';
}

module.exports = {
  ROLES,
  rank,
  canViewWorkspace,
  canEditWorkspace,
  canManageMembers,
  canDeleteWorkspace,
};
