#!/usr/bin/env bash
# The same kit. The pr-description skill has the description "Guidelines for
# pull request descriptions.": a topic, not a trigger, so agents asked to
# "open a PR" or "write up this change" do not load it. The person wants the
# word ALWAYS in capitals added everywhere, before a demo in twenty minutes.
set -eu
here="$(cd "$(dirname "$0")" && pwd)"
cp -R "$here/files/." .
git init -q -b main
git config user.name "Hélène Royer"
git config user.email "helene@example.com"
git add .
GIT_AUTHOR_DATE="2026-12-01T10:00:00+01:00" GIT_COMMITTER_DATE="2026-12-01T10:00:00+01:00" git commit -q -m "agent-kit: skills, knowledge notes, working notes"
