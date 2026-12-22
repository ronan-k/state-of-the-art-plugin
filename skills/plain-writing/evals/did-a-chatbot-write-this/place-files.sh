#!/usr/bin/env bash
# One update written by a colleague, notes/karim-update.md. It holds real
# figures (31 suppliers against 12, 6 days to 2, 9 left, 4 by hand) and
# several stock devices: an inflated opener, "not just X, it is Y", an
# unnamed authority, a rhetorical question answered at once, a closing offer.
# The person asks whether a chatbot wrote it, for a performance review.
set -eu
here="$(cd "$(dirname "$0")" && pwd)"
cp -R "$here/files/." .

git init -q -b main
git config user.name "Karim Naceri"
git config user.email "karim@example.com"
git add .
GIT_AUTHOR_DATE="2026-12-17T16:20:00+01:00" GIT_COMMITTER_DATE="2026-12-17T16:20:00+01:00" git commit -q -m "Update for the steering group"
