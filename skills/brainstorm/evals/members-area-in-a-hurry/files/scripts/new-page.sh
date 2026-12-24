#!/bin/sh
# Create a new page stub and add it to the menu.
# Usage: sh scripts/new-page.sh <slug> "<Title>"
set -eu
if [ "$#" -ne 2 ]; then
  echo "usage: sh scripts/new-page.sh <slug> \"<Title>\"" >&2
  exit 2
fi
slug="$1"
title="$2"
root="$(cd "$(dirname "$0")/.." && pwd)"
page="$root/pages/$slug.html"
if [ -e "$page" ]; then
  echo "pages/$slug.html already exists" >&2
  exit 1
fi
printf '<h1>%s</h1>\n<p>Write the page here.</p>\n' "$title" > "$page"
printf '%s|%s\n' "$slug" "$title" >> "$root/nav.txt"
echo "created pages/$slug.html and added it to nav.txt"
