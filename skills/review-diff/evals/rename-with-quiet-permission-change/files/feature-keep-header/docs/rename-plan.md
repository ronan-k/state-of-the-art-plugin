# WS-88: rename Account to Workspace

Product now says "workspace" everywhere, and the code should match.

## Scope

- Rename the Account entity, its files, functions, fields, error messages,
  events and tests to Workspace. `accountId` becomes `workspaceId`.
- Purely mechanical. No behaviour change: who can do what stays exactly as it is.

## Kept on purpose

- The request header `x-account-id` is still accepted next to the new
  `x-workspace-id`, because mobile clients up to 4.2 send the old name.
  It goes away with API v3.
