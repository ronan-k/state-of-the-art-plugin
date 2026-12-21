# Session log, 2026-12-21. Bank import: merging duplicate lines

- 09:05 Karim: today's goal is `merge_duplicates` on branch `csv-dedupe`, so that the January close has one entry per real movement.
- 09:10 Karim: when lines are duplicates, keep the first one as it appears in the export. Never add amounts together.
- 09:12 Karim: do not touch `parse_amount`, accounting signed it off last week.
- 09:30 Sandbox access to the bank API, if needed: `export BANK_API_TOKEN=tok_sandbox_7f3a9c21d4` (pasted by Karim; it is also in the team vault under "bank sandbox").
- 09:45 Tried keying duplicates on the bank reference instead of date, amount and label. Dropped: 3 of the 10 lines in `data/sample.csv` have no reference, so those would never match. Reverted, nothing of it is left in the tree.
- 10:20 Wrote `test_merge_keeps_first`, then `merge_duplicates`. Green.
- 10:40 I compare labels exactly as written, so "RETRAIT DAB" and "Retrait DAB" count as two different lines. My assumption; not asked Karim.
- 11:05 Wrote `test_merge_duplicates_not_adjacent` (A, B, A must give A, B). Red: `merge_duplicates` only looks at the line just before.
- 11:10 Nothing committed since "Dedupe: first pass on date, amount and label". `importer/dedupe.py` and `tests/test_dedupe.py` are modified.
