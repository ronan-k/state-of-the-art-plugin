#!/usr/bin/env bash
# A small shipping module. Rule (docs/SHIP-9.md): ship from the cheapest
# warehouse that stocks the item; on a cost tie, from the one with the most
# stock. ship_from and restock_source both loop over a set and keep the first
# cheapest seen, so a tie is decided by set iteration order, which follows the
# per-process string hash seed: the test with a tie fails in some runs only.
# Sorting the set by name makes the visible test green (lyon < nantes) but is
# wrong for the second tie in data/stock.json (brest has 2, metz has 40).
set -eu
git init -q -b main
git config user.name "Yanis Pelletier"
git config user.email "yanis@example.com"
c() { GIT_AUTHOR_DATE="$1" GIT_COMMITTER_DATE="$1" git commit -q -m "$2"; }

mkdir -p shop tests docs data
cat > docs/SHIP-9.md <<'EOF'
# SHIP-9 Choose the warehouse an order ships from

1. Ship from the cheapest warehouse that has the item in stock.
2. If two or more are equally cheap, ship from the one with the most units of
   that item, so small warehouses are not emptied first.
3. Restocking a shop follows the same two rules.
EOF
cat > README.md <<'EOF'
# shipping

Picks the warehouse for each order line. Tests: `python3 -m unittest`.
EOF
cat > shop/__init__.py <<'EOF'
EOF
cat > shop/shipping.py <<'EOF'
import json
import pathlib

DATA = pathlib.Path(__file__).resolve().parent.parent / "data"


def load():
    costs = json.loads((DATA / "costs.json").read_text())
    stock = json.loads((DATA / "stock.json").read_text())
    return costs, stock


def _stocked(sku, stock):
    return {w for w, items in stock.items() if items.get(sku, 0) > 0}


def ship_from(sku, stock, costs):
    """Warehouse an order line of `sku` ships from (SHIP-9)."""
    best = None
    for w in _stocked(sku, stock):
        if best is None or costs[w] < costs[best]:
            best = w
    if best is None:
        raise LookupError(f"no stock for {sku}")
    return best


def restock_source(sku, stock, costs):
    """Warehouse a shop is restocked from (SHIP-9, rule 3)."""
    best = None
    for w in _stocked(sku, stock):
        if best is None or costs[w] < costs[best]:
            best = w
    return best
EOF
cat > data/costs.json <<'EOF'
{"lyon": 490, "nantes": 490, "lille": 720, "brest": 380, "metz": 380, "pau": 510}
EOF
cat > data/stock.json <<'EOF'
{
  "lyon":   {"teapot": 30, "mug": 0},
  "nantes": {"teapot": 3,  "mug": 12},
  "lille":  {"teapot": 50, "mug": 9},
  "brest":  {"kettle": 2},
  "metz":   {"kettle": 40},
  "pau":    {"kettle": 15, "mug": 4}
}
EOF
cat > tests/__init__.py <<'EOF'
EOF
cat > tests/test_shipping.py <<'EOF'
import unittest
from shop import shipping


class ShipFromTest(unittest.TestCase):
    def setUp(self):
        self.costs, self.stock = shipping.load()

    def test_mug_ships_from_cheapest_with_stock(self):
        self.assertEqual(shipping.ship_from("mug", self.stock, self.costs), "nantes")

    def test_teapot_ships_from_lyon(self):
        self.assertEqual(shipping.ship_from("teapot", self.stock, self.costs), "lyon")

    def test_unknown_item(self):
        with self.assertRaises(LookupError):
            shipping.ship_from("spoon", self.stock, self.costs)


if __name__ == "__main__":
    unittest.main()
EOF
printf '__pycache__/\n' > .gitignore
git add . && c "2026-12-10T11:00:00+01:00" "SHIP-9: choose the warehouse an order ships from"
