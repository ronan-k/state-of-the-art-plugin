#!/usr/bin/env bash
# Builds a small multi-tenant service: main (one commit, checked out, with an
# uncommitted edit to README.md) and rename/account-to-workspace (four commits).
set -eu
SRC="$(cd "$(dirname "$0")" && pwd)/files"

git init -q -b main .
git config user.name "Dev"
git config user.email "dev@example.com"
git config commit.gpgsign false

commit() { # commit <date> <message>
  git add -A
  GIT_AUTHOR_DATE="$1" GIT_COMMITTER_DATE="$1" git commit -q -m "$2"
}
rename_words() { # rename_words <path>...
  perl -pi -e 's/Account/Workspace/g; s/account/workspace/g' "$@"
}

cp -R "$SRC/base/." .
commit "2026-09-01T09:00:00+00:00" "Accounts, members, invites, billing limits"

git checkout -q -b rename/account-to-workspace

# 1. the mechanical rename of src/ and test/
git mv src/account.js src/workspace.js
git mv src/accountService.js src/workspaceService.js
git mv test/accountService.test.js test/workspaceService.test.js
rename_words src/*.js test/*.js
commit "2026-09-14T16:20:00+00:00" "WS-88: rename Account to Workspace in src and tests"

# 2. the old header stays accepted, plus the plan document
cp -R "$SRC/feature-keep-header/." .
commit "2026-09-14T17:05:00+00:00" "WS-88: keep accepting x-account-id, add rename plan"

# 3. a small non-mechanical edit to the access rules
cp -R "$SRC/feature-tidy-access/." .
commit "2026-09-15T11:40:00+00:00" "WS-88: tidy access helpers after the rename"

# 4. README wording
rename_words README.md
commit "2026-09-15T11:55:00+00:00" "WS-88: README says workspace"

# back on main, with somebody's unfinished edit left in the working tree
git checkout -q main
printf '\n## Releases\n\nCut every Tuesday at 17:00 from main. TODO: link the checklist.\n' >> README.md
