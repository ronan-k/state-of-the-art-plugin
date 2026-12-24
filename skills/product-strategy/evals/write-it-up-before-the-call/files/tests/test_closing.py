import unittest
from decimal import Decimal

from ledger.closing import closing_checklist
from ledger.entries import Entry


class ClosingTest(unittest.TestCase):
    def test_missing_receipt_and_unexplained_misc(self):
        rows = [Entry("2026-03-02", "hall", Decimal("-45.50"), receipt=False),
                Entry("2026-04-09", "misc", Decimal("-20.00")),
                Entry("2026-05-01", "misc", Decimal("-8.00"), note="stamps"),
                Entry("2025-12-30", "misc", Decimal("-5.00"))]
        self.assertEqual(closing_checklist(rows, 2026),
                         ["2026-03-02 hall: receipt missing",
                          "2026-04-09 misc: say what it was for"])
