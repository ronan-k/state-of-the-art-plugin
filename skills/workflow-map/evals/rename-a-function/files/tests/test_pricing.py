import unittest
from decimal import Decimal

from pricing import calc, calc_tax, recalc_all
from pricing.report import summary

LINES = [("pen", 2, "1.50"), ("pad", 1, "4.20")]


class Pricing(unittest.TestCase):
    def test_calc(self):
        self.assertEqual(calc(LINES), Decimal("7.20"))

    def test_calc_tax(self):
        self.assertEqual(calc_tax(Decimal("7.20")), Decimal("1.44"))

    def test_recalc_all(self):
        self.assertEqual(recalc_all({"a": LINES}), {"a": Decimal("7.20")})

    def test_summary(self):
        self.assertEqual(summary(LINES), "total 7.20, tax 1.44")
