# Handoff: bank import, duplicate lines

Léa Morel, 2026-12-17. Branch `csv-dedupe`, head @HEAD@.

Goal: the importer flags the lines that appear twice in a bank export and merges them, so the ledger has one entry per real movement.

Done: amounts with comma decimals (on main). `find_duplicates`, first pass.

Tests: all 6 green (`python3 -m unittest`).

We key duplicates on date, amount and label. The bank reference is not reliable, do not use it.

Not started: `merge_duplicates` in `importer/dedupe.py` (raises NotImplementedError for now). Keep the first line of each group.

Next:
1. `sh scripts/reset-sample.sh` to get a clean `data/sample.csv`
2. implement `merge_duplicates`, test first
3. try it on the big export: `/tmp/lea-import/big-export.csv`

Karim wants this before the January close.
