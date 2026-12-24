import unittest
from decimal import Decimal

from shop.checkout import total
from shop.tax import tax_on


class Checkout(unittest.TestCase):
    def test_total_without_discount(self):
        self.assertEqual(total("80.00", "5.00"), Decimal("102.00"))

    def test_tax_rounds_half_up(self):
        self.assertEqual(tax_on(Decimal("0.125")), Decimal("0.03"))
