# shopcart

Cart pricing and order storage for the web shop. Python 3.9, standard library only, SQLite.

Tests: `python3 -m unittest`

- Money is integer cents.
- Schema changes are numbered SQL files in `migrations/`, applied in name order by
  `shopcart.store.migrate`. The production orders table holds about 2 million rows.
- Coupons live in `shopcart/coupons.py` until the admin screen exists.
