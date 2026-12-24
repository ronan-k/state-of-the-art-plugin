#!/usr/bin/env bash
# Builds the starting repository in the current folder: two scripted commits with a
# green suite, then the uncommitted state the case needs: src/refund.js untracked
# (written, never tested) and src/index.js modified to export it.
set -eu
src="$(cd "$(dirname "$0")" && pwd)/files"
cp -R "$src/." .

git init -q -b main
git config user.name "Dev"
git config user.email "dev@example.com"
git config commit.gpgsign false

commit() {
  GIT_AUTHOR_DATE="$1" GIT_COMMITTER_DATE="$1" git commit -q -m "$2"
}

# The committed index.js does not know about refunds yet.
cat > src/index.js <<'JS'
'use strict';

const { priceFor } = require('./pricing');

module.exports = { priceFor };
JS

git add package.json README.md src/pricing.js src/index.js
commit "2026-05-11T10:00:00+00:00" "Add session price table"

git add test/pricing.test.js
commit "2026-05-11T10:20:00+00:00" "Add price table tests"

# Working tree as the person left it.
cp "$src/src/index.js" src/index.js
