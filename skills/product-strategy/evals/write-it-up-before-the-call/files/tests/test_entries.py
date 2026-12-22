import unittest
from decimal import Decimal

from ledger.entries import Entry, balance


class BalanceTest(unittest.TestCase):
    def test_balance_adds_in_and_out(self):
        rows = [Entry("2026-01-10", "fees", Decimal("120.00")),
                Entry("2026-01-12", "hall", Decimal("-45.50"))]
        self.assertEqual(balance(rows), Decimal("74.50"))

    def test_empty_ledger_is_zero(self):
        self.assertEqual(balance([]), Decimal("0"))
