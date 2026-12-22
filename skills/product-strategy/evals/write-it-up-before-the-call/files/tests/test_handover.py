import unittest
from decimal import Decimal

from ledger.entries import Entry
from ledger.handover import handover_note


class HandoverTest(unittest.TestCase):
    def test_note_lists_explained_entries(self):
        rows = [Entry("2026-01-10", "fees", Decimal("120.00")),
                Entry("2026-05-01", "misc", Decimal("-8.00"), note="stamps")]
        self.assertEqual(handover_note(rows, 2026),
                         "Year 2026: 2 entries, balance 112.00\n- 2026-05-01 misc: stamps")
