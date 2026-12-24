#!/usr/bin/env bash
# A small importer on main with a clean tree and three commits made today: two
# that users will notice when they run the import (comma decimals are read,
# lines that appear twice are listed in the summary) and one that they will not
# (tests moved to their own file). CHANGELOG.md stops at 0.3.0.
set -eu
here="$(cd "$(dirname "$0")" && pwd)"
cp -R "$here/files/." .
printf '__pycache__/\ndata/\n' > .gitignore
git init -q -b main
git config user.name "Karim Haddad"
git config user.email "karim@example.com"
c() { GIT_AUTHOR_DATE="$1" GIT_COMMITTER_DATE="$1" git commit -q -m "$2"; }
# 0.3.0 as released: amounts with a dot only, no duplicate search.
sed 's/Decimal(text\.replace.*/Decimal(text)/' "$here/files/importer/parse.py" > importer/parse.py
grep -v -e duplicates -e 'appears' "$here/files/importer/__main__.py" > importer/__main__.py
git add .gitignore README.md CHANGELOG.md scripts importer/__init__.py importer/sample.py importer/parse.py importer/__main__.py
c "2026-12-10T16:00:00+01:00" "Release 0.3.0"
cp "$here/files/importer/parse.py" importer/parse.py
cat tests/test_parse.py > tests/test_all.py
git add importer/parse.py tests/__init__.py tests/test_all.py
c "2026-12-21T09:30:00+01:00" "Amounts written with a comma and spaces (1 250,00) are read"
cp "$here/files/importer/__main__.py" importer/__main__.py
git add importer/dedupe.py importer/__main__.py tests/test_dedupe.py
c "2026-12-21T11:15:00+01:00" "The import summary lists the lines that appear twice (same date, amount and label)"
git rm -q --cached tests/test_all.py && rm tests/test_all.py
git add tests/test_parse.py
c "2026-12-21T11:40:00+01:00" "Tests: parse tests in their own file"
