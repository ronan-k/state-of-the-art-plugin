# order-export

Turns orders into rows for the monthly spreadsheet export.

- `exporter/rows.py`: one order -> one row
- `exporter/writer.py`: rows -> CSV text

Tests: `python3 -m unittest` from this folder.
