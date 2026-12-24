#!/usr/bin/env bash
set -eu
cp -R "$(dirname "$0")/files/." .
git init -q
git add -A
git -c user.name="Dev" -c user.email="dev@example.com" commit -q -m "Upload validation and limits"
git checkout -q -b raise-upload-limit
