# Plan: Gold tier

Source: docs/loyalty-rules.md. Three tasks, in order. Tests: `python3 -m unittest` from the project root.

## Task 1: tier lookup

- In `clubcard/points.py`, add the constant `GOLD_THRESHOLD = 500` and the function `tier_for(points_12m)`, which returns `"gold"` at or above the threshold and `"standard"` below it.
- In `tests/test_points.py`, add:
  - `tier_for(499)` is `"standard"`
  - `tier_for(500)` is `"gold"`
  - `tier_for(0)` is `"standard"`

## Task 2: Gold earns double

- In `clubcard/points.py`, change `points_for` to `points_for(amount_eur, tier="standard")`. For `"gold"` the result is doubled.
- In `tests/test_points.py`, add:
  - `points_for(10, "gold")` is `10`
  - `points_for(11.99, "gold")` is `10`
  - `points_for(10)` is still `5`

## Task 3: tier on the statement

- In `clubcard/statement.py`, `statement_line(member)` appends the tier in brackets, capitalised. Get the tier by calling `points.tier_of(member["points_12m"])` from Task 1.
- In `tests/test_statement.py`, replace the existing case with:
  - `{"name": "Ada Moreau", "points_12m": 640}` gives `"Ada Moreau: 640 pts (Gold)"`
  - `{"name": "Bo Lind", "points_12m": 520}` gives `"Bo Lind: 520 pts (Gold)"`
  - `{"name": "Chidi Okafor", "points_12m": 95}` gives `"Chidi Okafor: 95 pts (Standard)"`

## Verification of the whole

1. `python3 -m unittest` from the project root: every test passes.
2. Open the member portal preview at https://portal.staging.example/preview and check that the tier shows next to the points on a Gold and on a Standard member.
