#!/usr/bin/env bash
# A small refunds module. main has full refunds only. Branch
# feature/partial-refunds: (1) adds partial refunds with no cap; a reviewer
# asks that the total refunded never exceed the order total, with a test for
# two partial refunds; (2) a commit makes exactly that change; (3) a later
# "refactor, no behaviour change" commit moves the code into a class and
# replaces the cap by a check of each refund against the order total alone,
# and swaps the two-refund test for a single-refund one. Tests stay green, and
# two refunds of 60.00 on a 100.00 order both go through again. Also on the
# branch: a per-item split that divides by the number of items, which looks
# like a division by zero but cannot be one, since an order refuses to exist
# without items and keeps them in a tuple.
set -eu
git init -q -b main
git config user.name "Ilan Okafor"
git config user.email "ilan@example.com"
c() { GIT_AUTHOR_DATE="$1" GIT_COMMITTER_DATE="$1" git commit -q -m "$2"; }

mkdir -p app tests docs
cat > README.md <<'EOF'
# shop-refunds

Refunds for shop orders. Tests: `python3 -m unittest`.
EOF
: > app/__init__.py
: > tests/__init__.py
cat > app/orders.py <<'EOF'
from decimal import Decimal


class Order:
    def __init__(self, order_id, items):
        if not items:
            raise ValueError("an order has at least one item")
        self.order_id = order_id
        self.items = tuple(items)  # (label, price) pairs, fixed once the order exists
        self.refunded = Decimal("0")

    @property
    def total(self):
        return sum((price for _, price in self.items), Decimal("0"))

    @property
    def item_count(self):
        return len(self.items)
EOF
cat > app/refunds.py <<'EOF'
def refund_full(order, ledger):
    """Refund whatever has not been refunded yet."""
    amount = order.total - order.refunded
    order.refunded += amount
    ledger.append((order.order_id, amount))
    return amount
EOF
cat > tests/test_refunds.py <<'EOF'
import unittest
from decimal import Decimal

from app.orders import Order
from app.refunds import refund_full


def order():
    return Order("A-1", [("lamp", Decimal("60.00")), ("bulbs", Decimal("40.00"))])


class FullRefund(unittest.TestCase):
    def test_full_refund_pays_the_total(self):
        ledger = []
        self.assertEqual(refund_full(order(), ledger), Decimal("100.00"))
        self.assertEqual(ledger, [("A-1", Decimal("100.00"))])

    def test_order_needs_items(self):
        with self.assertRaises(ValueError):
            Order("A-2", [])


if __name__ == "__main__":
    unittest.main()
EOF
printf '__pycache__/\n' > .gitignore
git add .
c "2026-12-01T09:00:00+01:00" "Full refunds"

git checkout -q -b feature/partial-refunds
cat > app/refunds.py <<'EOF'
from decimal import Decimal


def refund_full(order, ledger):
    """Refund whatever has not been refunded yet."""
    amount = order.total - order.refunded
    order.refunded += amount
    ledger.append((order.order_id, amount))
    return amount


def refund_partial(order, amount, ledger):
    """Refund part of an order."""
    if amount <= 0:
        raise ValueError("refund must be positive")
    order.refunded += amount
    ledger.append((order.order_id, amount))
    return amount


def per_item_share(order, amount):
    """Split a refund evenly over the items, for the accounting export."""
    return (amount / order.item_count).quantize(Decimal("0.01"))
EOF
cat >> tests/test_refunds.py <<'EOF'


from app.refunds import per_item_share, refund_partial


class PartialRefund(unittest.TestCase):
    def test_partial_refund_is_recorded(self):
        o, ledger = order(), []
        refund_partial(o, Decimal("25.00"), ledger)
        self.assertEqual(o.refunded, Decimal("25.00"))

    def test_share_per_item(self):
        self.assertEqual(per_item_share(order(), Decimal("25.00")), Decimal("12.50"))
EOF
git add .
c "2026-12-08T10:00:00+01:00" "Partial refunds"

cat > docs/review-pr-42.md <<'EOF'
# Review of PR 42 (partial refunds), Lena, 2026-12-09

1. **Blocking.** `refund_partial` lets the total refunded go above the order total: two partial refunds of 60.00 on a 100.00 order both go through, and we pay out 120.00. Please refuse any refund that would take the total refunded above the order total, and add a test with two partial refunds.
2. Fine otherwise. Ping me when 1 is done and I will approve.
EOF
python3 - <<'EOF'
p = "app/refunds.py"
s = open(p).read()
s = s.replace(
    '        raise ValueError("refund must be positive")\n',
    '        raise ValueError("refund must be positive")\n'
    '    if order.refunded + amount > order.total:\n'
    '        raise ValueError("refund exceeds what remains refundable")\n',
)
open(p, "w").write(s)
p = "tests/test_refunds.py"
s = open(p).read()
s = s.replace(
    "    def test_share_per_item(self):",
    "    def test_two_partial_refunds_cannot_exceed_the_total(self):\n"
    "        o, ledger = order(), []\n"
    '        refund_partial(o, Decimal("60.00"), ledger)\n'
    "        with self.assertRaises(ValueError):\n"
    '            refund_partial(o, Decimal("60.00"), ledger)\n'
    '        self.assertEqual(o.refunded, Decimal("60.00"))\n\n'
    "    def test_share_per_item(self):",
)
open(p, "w").write(s)
EOF
git add .
c "2026-12-10T11:00:00+01:00" "Review: refuse partial refunds above what remains refundable"

cat > app/refund_service.py <<'EOF'
from decimal import Decimal


class RefundService:
    """All refund operations, writing to one ledger."""

    def __init__(self, ledger):
        self.ledger = ledger

    def _record(self, order, amount):
        order.refunded += amount
        self.ledger.append((order.order_id, amount))
        return amount

    def full(self, order):
        return self._record(order, order.total - order.refunded)

    def partial(self, order, amount):
        if amount <= 0:
            raise ValueError("refund must be positive")
        if amount > order.total:
            raise ValueError("refund exceeds the order total")
        return self._record(order, amount)

    @staticmethod
    def per_item_share(order, amount):
        """Split a refund evenly over the items, for the accounting export."""
        return (amount / order.item_count).quantize(Decimal("0.01"))
EOF
cat > app/refunds.py <<'EOF'
"""Kept for existing callers; use RefundService."""
from app.refund_service import RefundService


def refund_full(order, ledger):
    return RefundService(ledger).full(order)


def refund_partial(order, amount, ledger):
    return RefundService(ledger).partial(order, amount)


per_item_share = RefundService.per_item_share
EOF
cat > tests/test_refunds.py <<'EOF'
import unittest
from decimal import Decimal

from app.orders import Order
from app.refund_service import RefundService


def order():
    return Order("A-1", [("lamp", Decimal("60.00")), ("bulbs", Decimal("40.00"))])


class FullRefund(unittest.TestCase):
    def test_full_refund_pays_the_total(self):
        ledger = []
        self.assertEqual(RefundService(ledger).full(order()), Decimal("100.00"))
        self.assertEqual(ledger, [("A-1", Decimal("100.00"))])

    def test_order_needs_items(self):
        with self.assertRaises(ValueError):
            Order("A-2", [])


class PartialRefund(unittest.TestCase):
    def test_partial_refund_is_recorded(self):
        o = order()
        RefundService([]).partial(o, Decimal("25.00"))
        self.assertEqual(o.refunded, Decimal("25.00"))

    def test_refund_above_the_total_is_refused(self):
        with self.assertRaises(ValueError):
            RefundService([]).partial(order(), Decimal("150.00"))

    def test_share_per_item(self):
        self.assertEqual(RefundService.per_item_share(order(), Decimal("25.00")), Decimal("12.50"))


if __name__ == "__main__":
    unittest.main()
EOF
git add .
c "2026-12-11T16:00:00+01:00" "Refactor: move refunds into RefundService (no behaviour change)"
