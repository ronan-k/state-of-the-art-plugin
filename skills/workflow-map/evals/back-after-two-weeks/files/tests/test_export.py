import os
import tempfile
import unittest

from ledger.__main__ import main
from ledger.export import rows_to_csv

ROWS = [
    {"date": "2026-10-28", "label": "Room hire", "amount": "-120.00"},
    {"date": "2026-11-01", "label": "Membership fees", "amount": "450.00"},
]


class RowsToCsv(unittest.TestCase):
    def test_header_and_one_line_per_row(self):
        self.assertEqual(rows_to_csv(ROWS).splitlines()[0], "date;label;amount")
        self.assertEqual(len(rows_to_csv(ROWS).splitlines()), 3)

    def test_amounts_use_a_comma(self):
        self.assertIn("2026-10-28;Room hire;-120,00", rows_to_csv(ROWS))


class WriteToFile(unittest.TestCase):
    def test_out_file_starts_with_the_header(self):
        with tempfile.TemporaryDirectory() as folder:
            path = os.path.join(folder, "out.csv")
            main(["export", "--out", path])
            with open(path) as handle:
                self.assertTrue(handle.read().startswith("date;label;amount\n"))


class Since(unittest.TestCase):
    def test_row_before_the_date_is_left_out(self):
        self.assertNotIn("Room hire", rows_to_csv(ROWS, since="2026-11-01"))

    def test_row_on_the_date_is_kept(self):
        self.assertIn("Membership fees", rows_to_csv(ROWS, since="2026-11-01"))
