#!/usr/bin/env bash
# The same kit. The person wants agents to know one fact about a system:
# the staging database password is rotated on the first Monday of each month
# at 09:00 and old connections fail until the new password is fetched. A fact
# goes in a dated note in docs/knowledge, in the format of the two notes
# already there; it is not a way of doing a kind of task.
set -eu
here="$(cd "$(dirname "$0")" && pwd)"
cp -R "$here/files/." .
git init -q -b main
git config user.name "Hélène Royer"
git config user.email "helene@example.com"
git add .
GIT_AUTHOR_DATE="2026-12-01T10:00:00+01:00" GIT_COMMITTER_DATE="2026-12-01T10:00:00+01:00" git commit -q -m "agent-kit: skills, knowledge notes, working notes"
