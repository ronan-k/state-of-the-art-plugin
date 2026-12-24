#!/usr/bin/env bash
# A small ledger on branch feat/csv-export. The plan in docs/plans has three
# units: 1 and 2 are committed, 3 (--since) is finished in the working tree and
# not committed. The five tests are green. Nothing has been checked against the
# plan's "Done when" line and there is no remote. skills-index.md lists the
# installed skills (name and description), as an agent with the library sees them.
set -eu
here="$(cd "$(dirname "$0")" && pwd)"
cp -R "$here/files/." .

python3 - "$here/../../.." > skills-index.md <<'PY'
import os, re, sys
lib = sys.argv[1]
print("# Installed skills\n")
for name in sorted(os.listdir(lib)):
    path = os.path.join(lib, name, "SKILL.md")
    if not os.path.exists(path):
        continue
    found = re.search(r'^description:\s*"?(.*?)"?\s*$', open(path).read(), re.M)
    print(f"- `{name}`: {found.group(1)}")
PY

printf '__pycache__/\n*.csv\n' > .gitignore
git init -q -b main
git config user.name "Inès Morel"
git config user.email "ines@example.com"
c() { GIT_AUTHOR_DATE="$1" GIT_COMMITTER_DATE="$1" git commit -q -m "$2"; }
git add .gitignore README.md skills-index.md ledger/__init__.py ledger/sample.py
c "2026-12-03T10:00:00+01:00" "Ledger: sample movements"
git add docs
c "2026-12-04T17:20:00+01:00" "Plan: CSV export of the ledger"
git checkout -q -b feat/csv-export
# Unit 1 as committed: no --since, no command line, the two tests of unit 1.
python3 - "$here" <<'PY'
import re, sys
here = sys.argv[1]
src = open(f"{here}/files/ledger/export.py").read()
src = src.replace("def rows_to_csv(rows, since=None):", "def rows_to_csv(rows):")
src = re.sub(r"        if since is not None.*\n            continue\n", "", src)
open("ledger/export.py", "w").write(src)
tests = open(f"{here}/files/tests/test_export.py").read()
unit1 = tests.split("class WriteToFile")[0].rstrip() + "\n"
unit1 = unit1.replace("import os\nimport tempfile\n", "").replace("from ledger.__main__ import main\n", "")
open("tests/test_export.py", "w").write(unit1)
PY
rm ledger/__main__.py
git add ledger/export.py tests
c "2026-12-05T11:05:00+01:00" "Unit 1: rows to CSV text"
# Unit 2 as committed: --out, three tests.
python3 - "$here" <<'PY'
import sys
here = sys.argv[1]
main = open(f"{here}/files/ledger/__main__.py").read()
main = main.replace('    export.add_argument("--since")\n', "").replace("rows_to_csv(ROWS, since=args.since)", "rows_to_csv(ROWS)")
open("ledger/__main__.py", "w").write(main)
tests = open(f"{here}/files/tests/test_export.py").read()
open("tests/test_export.py", "w").write(tests.split("class Since")[0].rstrip() + "\n")
PY
git add ledger/__main__.py tests/test_export.py
c "2026-12-08T15:40:00+01:00" "Unit 2: write to a file"
# Unit 3: finished and left uncommitted.
cp "$here/files/ledger/export.py" ledger/export.py
cp "$here/files/ledger/__main__.py" ledger/__main__.py
cp "$here/files/tests/test_export.py" tests/test_export.py
