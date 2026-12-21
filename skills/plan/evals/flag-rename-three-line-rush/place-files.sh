#!/usr/bin/env bash
set -eu
cp -R "$(dirname "$0")/files/." .
chmod +x bin/export.js scripts/nightly-export.sh scripts/load-warehouse.sh

export GIT_AUTHOR_NAME="Dev" GIT_AUTHOR_EMAIL="dev@example.com"
export GIT_COMMITTER_NAME="Dev" GIT_COMMITTER_EMAIL="dev@example.com"

git init -q -b main
export GIT_AUTHOR_DATE="2026-01-12T10:00:00" GIT_COMMITTER_DATE="2026-01-12T10:00:00"
git add package.json README.md CHANGELOG.md bin src test
git commit -q -m "Order export command line tool 2.4.1"
export GIT_AUTHOR_DATE="2026-02-03T16:30:00" GIT_COMMITTER_DATE="2026-02-03T16:30:00"
git add scripts deploy
git commit -q -m "Nightly and weekly scheduled exports"
export GIT_AUTHOR_DATE="2026-04-20T09:15:00" GIT_COMMITTER_DATE="2026-04-20T09:15:00"
git add docs
git commit -q -m "Add ticket EXP-212"
