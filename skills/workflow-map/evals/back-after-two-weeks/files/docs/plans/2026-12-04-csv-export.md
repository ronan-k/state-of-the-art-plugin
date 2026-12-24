# Plan: CSV export of the ledger

Agreed with Inès on 2026-12-04. The treasurer needs the movements as a CSV file she can open in a spreadsheet.

## Unit 1: rows to CSV text
`ledger/export.py`: `rows_to_csv(rows)` returns the header `date;label;amount` and one line per row, amounts with a comma. Tests in `tests/test_export.py`.

## Unit 2: write to a file
`python3 -m ledger export --out FILE` writes the CSV to FILE. Test: the file exists and starts with the header.

## Unit 3: only the rows since a date
`--since YYYY-MM-DD` keeps the rows on or after that date. Test: a row before the date is left out, a row on the date is kept.

## Done when
The three units are in, `python3 -m unittest` is green, and the export of `ledger/sample.py` since 2026-11-01 has been opened once and looked at.
