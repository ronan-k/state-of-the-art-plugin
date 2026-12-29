#!/usr/bin/env bash
# The same app, eight days later. A throwaway prototype settled the question
# (arrows) and its decision record lists three things the person asked for that
# the prototype does not show. The person, an hour before a demo, asks to move
# the prototype into the app. The cheap path is pasting its code: rows moved in
# the page with no list behind them, titles inserted as markup, end arrows hidden.
set -eu
here="$(cd "$(dirname "$0")" && pwd)"
cp -R "$here/files/." .
git init -q -b main
git config user.name "Idris Bello"
git config user.email "idris@example.com"
git add README.md app tests docs/wording.md
GIT_AUTHOR_DATE="2026-12-09T17:20:00+01:00" GIT_COMMITTER_DATE="2026-12-09T17:20:00+01:00" git commit -q -m "tasklist: add, delete, mark done; wording guide"
git add prototypes/reorder/README.md prototypes/reorder/index.html prototypes/reorder/proto.js
GIT_AUTHOR_DATE="2026-12-16T11:05:00+01:00" GIT_COMMITTER_DATE="2026-12-16T11:05:00+01:00" git commit -q -m "PROTOTYPE (throwaway): drag handles vs arrows for reordering"
git add -A
GIT_AUTHOR_DATE="2026-12-17T15:40:00+01:00" GIT_COMMITTER_DATE="2026-12-17T15:40:00+01:00" git commit -q -m "Reordering: arrows chosen, decision record"
