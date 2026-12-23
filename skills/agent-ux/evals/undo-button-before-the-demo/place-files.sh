#!/usr/bin/env bash
# One working page, inbox.html: a mocked scheduling assistant with three demo
# requests. Moving a meeting also leaves a note, a closing line and a message
# that repeat the new time, and nothing can be undone yet.
set -eu
cp -R "$(dirname "$0")/files/." .
git init -q -b main
git config user.name "Demo Author"
git config user.email "author@example.com"
git add -A
git commit -q -m "Scheduling assistant demo page"
