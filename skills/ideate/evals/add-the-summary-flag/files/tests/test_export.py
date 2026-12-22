import os
import tempfile
import unittest
from decimal import Decimal

from exporter.__main__ import main
from exporter.export import totals
from exporter.sample import ROWS


class Export(unittest.TestCase):
    def test_totals(self):
        self.assertEqual(totals(ROWS), {"in": Decimal("450.00"), "out": Decimal("-156.50"), "balance": Decimal("293.50")})

    def test_file_has_a_header_and_one_line_per_row(self):
        with tempfile.TemporaryDirectory() as folder:
            path = os.path.join(folder, "out.csv")
            self.assertEqual(main([path]), 0)
            with open(path) as handle:
                lines = handle.read().splitlines()
        self.assertEqual(lines[0], "date;label;amount")
        self.assertEqual(len(lines), 4)

    def test_usage_without_argument(self):
        self.assertEqual(main([]), 2)
