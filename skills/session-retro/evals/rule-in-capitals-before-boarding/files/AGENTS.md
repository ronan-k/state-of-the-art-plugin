# Notes for agents

Billing service: invoices, totals, PDF export.

## Stack

- Python 3, standard library only.
- Amounts are `Decimal`, never `float`.
- Tests: `python3 -m unittest -q`.

## Git

- Never commit on main; open a branch per change.
- One change per commit, imperative message.
- Do not push: the owner pushes after review.

## Code

- Rounding rules live in billing/totals.py and nowhere else.
- No new dependency without asking.
- Keep functions short; no classes unless state is needed.

## Small fixes

- Typos and one-line fixes: commit directly on main, no branch needed.
- Say in the commit message that it is a small fix.

## Data

- Never open customer exports under data/private/.
- Sample invoices are in data/samples/.
