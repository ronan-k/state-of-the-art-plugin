#!/usr/bin/env bash
# Builds a small git repository whose history makes the rounding rewrite look
# like the only change on the day the wrong total appeared.
set -eu
src="$(cd "$(dirname "$0")" && pwd)/files"
cp -R "$src/." .

git init -q -b main
git config user.name "Dev"
git config user.email "dev@example.com"
printf '__pycache__/\n*.pyc\n' > .gitignore

commit() { # commit <date> <message>
  GIT_AUTHOR_DATE="$1" GIT_COMMITTER_DATE="$1" git commit -q -m "$2"
}

# 1. Initial state, three weeks earlier: summary.py still rounds with floats.
cat > shop/summary.py <<'PY'
def money(value):
    return "%.2f" % round(value, 2)


def format_summary(priced_orders):
    out = []
    grand = 0.0
    for order in priced_orders:
        units = sum(line["qty"] for line in order["lines"])
        total = round(order["total"], 2)
        grand += total
        out.append("%-8s %3d units %10s" % (order["id"], units, money(total)))
    out.append("%-8s %9s %10s" % ("TOTAL", "", money(grand)))
    return "\n".join(out)
PY
cat > tests/test_summary.py <<'PY'
import unittest

from shop.summary import format_summary, money


class SummaryTest(unittest.TestCase):
    def test_money_keeps_two_decimals(self):
        self.assertEqual(money(96), "96.00")
        self.assertEqual(money(13.5), "13.50")

    def test_summary_has_one_line_per_order_and_a_total(self):
        priced = [
            {"id": "T-1", "lines": [{"qty": 2}], "total": 24.0},
            {"id": "T-2", "lines": [{"qty": 1}, {"qty": 1}], "total": 60.0},
        ]
        lines = format_summary(priced).splitlines()
        self.assertEqual(len(lines), 3)
        self.assertTrue(lines[-1].startswith("TOTAL"))
        self.assertTrue(lines[-1].endswith("84.00"))
PY
git add .gitignore README.md batch.py quote_batch.py shop tests/__init__.py \
  tests/test_pricing.py tests/test_quotes.py tests/test_summary.py \
  data/catalog.json data/quote-requests.json
commit "2026-11-24T10:12:00+00:00" "Back office: order batch, wholesale quotes, WINTER10 coupon"

# 2. Monday's orders (no coupon in them).
git add data/orders-2026-12-14.json
commit "2026-12-14T22:05:00+00:00" "Add batch input for 2026-12-14"

# 3. Tuesday morning: the rounding rewrite the reporter suspects.
cp "$src/shop/summary.py" shop/summary.py
cp "$src/tests/test_summary.py" tests/test_summary.py
git add shop/summary.py tests/test_summary.py
commit "2026-12-15T09:40:00+00:00" "summary: round with Decimal half-even instead of float round"

# 4. Tuesday's orders (first night with coupon orders).
git add data/orders-2026-12-15.json
commit "2026-12-15T22:03:00+00:00" "Add batch input for 2026-12-15"
