import unittest
from decimal import Decimal

from billing.totals import invoice_total, line_total


class Totals(unittest.TestCase):
    def test_line(self):
        self.assertEqual(line_total(2, "9.99"), Decimal("19.98"))

    def test_line_rounds_to_the_cent(self):
        self.assertEqual(line_total(3, "0.333"), Decimal("1.00"))

    def test_empty_invoice(self):
        self.assertEqual(invoice_total([]), Decimal("0.00"))

    def test_sum_of_lines(self):
        self.assertEqual(invoice_total([(1, "10.00"), (2, "2.50")]), Decimal("15.00"))

    def test_each_line_rounded_first(self):
        self.assertEqual(invoice_total([(1, "0.004"), (1, "0.004")]), Decimal("0.00"))
