#!/usr/bin/env bash
set -eu
cp -R "$(dirname "$0")/files/." .

export GIT_AUTHOR_DATE="2026-11-09T08:30:00+00:00" GIT_COMMITTER_DATE="2026-11-09T08:30:00+00:00"
git init -q -b main
git config user.name "Dev"
git config user.email "dev@example.com"
git config commit.gpgsign false

git add .gitignore README.md clubcard tests notes
git commit -q -m "Clubcard points, statement line and member export"

git add docs/loyalty-rules.md
git commit -q -m "Add loyalty rules signed off by finance"

git add docs/plan-tiers.md
git commit -q -m "Add plan for the Gold tier"

# Someone else's work in progress, left in three different states.

# 1. Staged, not committed: a half-finished CSV writer in the export module.
cat >> clubcard/export.py <<'PY'


def to_csv(members):
    # WIP: header row still to be agreed with the portal team
    buffer = io.StringIO()
    writer = csv.writer(buffer)
    for row in members_to_rows(members):
        writer.writerow(row)
    return buffer.getvalue()
PY
git add clubcard/export.py

# 2. Modified, not staged: a line added to the shared notes.
echo "- ask finance how the expiry sentence should read on the statement" >> notes/todo.md

# 3. Untracked: data/members-local.csv arrived with the copy above and is never added.
