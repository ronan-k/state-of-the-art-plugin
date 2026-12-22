import unittest
from decimal import Decimal

from firms.consolidated import consolidated_balance
from ledger.entries import Entry


class ConsolidatedTest(unittest.TestCase):
    def test_total_over_clubs(self):
        books = {"Chorale": [Entry("2026-01-10", "fees", Decimal("120.00"))],
                 "Judo Nord": [Entry("2026-01-12", "hall", Decimal("-45.50"))]}
        per_club, total = consolidated_balance(books)
        self.assertEqual(per_club["Judo Nord"], Decimal("-45.50"))
        self.assertEqual(total, Decimal("74.50"))
