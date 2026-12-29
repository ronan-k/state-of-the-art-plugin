import unittest

from tally.ledger import export_line, import_line


class LedgerRoundTripTest(unittest.TestCase):
    def test_export_then_import_gives_the_same_cents(self):
        for cents in (0, 5, 1250, 99999, -5, -250, -1200):
            with self.subTest(cents=cents):
                entry_id, read_back = import_line(export_line("e1", cents))
                self.assertEqual(entry_id, "e1")
                self.assertEqual(read_back, cents)


if __name__ == "__main__":
    unittest.main()
