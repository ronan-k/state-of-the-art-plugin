#!/usr/bin/env bash
# One working page, orders.html: a mocked purchasing assistant with three demo
# requests. Placing an order also leaves a note, a closing line and a message
# that repeat it, and the supplier has no way to answer yet.
set -eu
cp -R "$(dirname "$0")/files/." .
git init -q -b main
git config user.name "Demo Author"
git config user.email "author@example.com"
git add -A
git commit -q -m "Purchasing assistant demo page"
