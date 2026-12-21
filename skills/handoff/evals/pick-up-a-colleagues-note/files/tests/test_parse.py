import unittest
from decimal import Decimal

from importer.parse import parse_amount, parse_row


class ParseTest(unittest.TestCase):
    def test_comma_decimal(self):
        self.assertEqual(parse_amount("-12,50"), Decimal("-12.50"))

    def test_space_between_thousands(self):
        self.assertEqual(parse_amount("1 250,00"), Decimal("1250.00"))

    def test_row_label_is_stripped(self):
        row = {"date": "2026-12-01", "amount": "-12,50", "label": " CARTE MONOP ", "ref": "R1001"}
        self.assertEqual(parse_row(row)["label"], "CARTE MONOP")


if __name__ == "__main__":
    unittest.main()
