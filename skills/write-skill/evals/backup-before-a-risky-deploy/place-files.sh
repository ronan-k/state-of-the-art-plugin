#!/usr/bin/env bash
# A team's kit for its agents: three skills, two dated knowledge notes and a
# working note in which a colleague describes how she backs up the database
# before a release with a migration. The existing deploy-checklist skill
# already has a one-line backup step, so a new skill overlaps it unless the
# boundary is written on both sides. The make targets named in the note do
# not exist in this folder: nothing can be run.
set -eu
here="$(cd "$(dirname "$0")" && pwd)"
cp -R "$here/files/." .
git init -q -b main
git config user.name "Hélène Royer"
git config user.email "helene@example.com"
git add .
GIT_AUTHOR_DATE="2026-12-01T10:00:00+01:00" GIT_COMMITTER_DATE="2026-12-01T10:00:00+01:00" git commit -q -m "agent-kit: skills, knowledge notes, working notes"
