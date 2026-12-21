#!/usr/bin/env bash
set -eu
src="$(cd "$(dirname "$0")" && pwd)/files"
# First commit: the state before the rename started.
mkdir -p exporter tests
cp "$src/README.md" .
cp "$src/exporter/__init__.py" exporter/
sed 's|%Y-%m-%d|%d/%m/%Y|' "$src/exporter/rows.py" > exporter/rows.py
sed -e 's/COLUMNS/FIELDS/' -e 's/Column names/Field names/' "$src/exporter/columns.py" > exporter/fields.py
sed -e 's/exporter\.columns/exporter.fields/' -e 's/COLUMNS/FIELDS/' -e 's/, delimiter=","//' -e 's/, delimiter=delimiter//' "$src/exporter/writer.py" > exporter/writer.py
cp "$src/tests/__init__.py" "$src/tests/test_rows.py" tests/
git init -q
git add -A
git -c user.name="Dev" -c user.email="dev@example.com" commit -q -m "Order export: rows and writer"
git checkout -q -b export-columns
# Working tree: the rename left half done, uncommitted, plus the notes.
rm exporter/fields.py exporter/writer.py
cp -R "$src/." .
