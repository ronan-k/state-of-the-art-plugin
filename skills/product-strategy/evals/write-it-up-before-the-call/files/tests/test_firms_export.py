import unittest
from decimal import Decimal

from firms.export import consolidated_csv
from ledger.entries import Entry


class ExportTest(unittest.TestCase):
    def test_csv_has_a_line_per_club_and_a_total(self):
        books = {"Judo Nord": [Entry("2026-01-12", "hall", Decimal("-45.50"))],
                 "Chorale": [Entry("2026-01-10", "fees", Decimal("120.00"))]}
        self.assertEqual(consolidated_csv(books),
                         "club,balance\nChorale,120.00\nJudo Nord,-45.50\nTOTAL,74.50\n")
