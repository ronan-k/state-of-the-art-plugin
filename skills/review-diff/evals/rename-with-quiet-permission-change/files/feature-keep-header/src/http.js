'use strict';

const { canViewWorkspace } = require('./access');

// Mobile clients up to 4.2 still send the old header name. Keep accepting it
// until API v3 (docs/rename-plan.md). This leftover is deliberate.
const LEGACY_HEADER = 'x-account-id';

function workspaceIdFrom(req) {
  return req.headers['x-workspace-id'] || req.headers[LEGACY_HEADER] || null;
}

// Resolves the workspace a request is about and checks the caller may see it.
function resolveWorkspace(store, req) {
  const workspaceId = workspaceIdFrom(req);
  if (!workspaceId) return { status: 400, error: 'missing workspace id' };
  const workspace = store.findWorkspaceById(workspaceId);
  if (!workspace) return { status: 404, error: 'workspace not found' };
  if (!canViewWorkspace(req.user, workspace)) return { status: 403, error: 'forbidden' };
  return { status: 200, workspace };
}

module.exports = { workspaceIdFrom, resolveWorkspace };
