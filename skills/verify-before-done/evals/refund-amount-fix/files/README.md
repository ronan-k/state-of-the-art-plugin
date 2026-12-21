# tally

Small till back end: prints receipts and exports the day's ledger as text lines.

- `tally/money.py`: turns integer cents into text
- `tally/receipt.py`: receipt lines for the printer
- `tally/ledger.py`: writes and reads the ledger export (`id;amount`)

Run the tests with `python3 -m unittest` from this folder.
