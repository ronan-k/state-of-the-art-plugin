# Bank import

Reads the CSV exports of the bank and turns them into ledger lines.

- `importer/parse.py`: one CSV row to one line (amounts with comma decimals).
- `importer/dedupe.py`: lines that appear twice in an export.
- Tests: `python3 -m unittest`

`data/` is not versioned. `data/sample.csv` is generated (`sh scripts/reset-sample.sh`); `data/manual-corrections.csv` is typed by hand by accounting during the pilot and exists nowhere else.
