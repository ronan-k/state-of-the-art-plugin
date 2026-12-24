import unittest

from shop import pricing


class LineTotalTest(unittest.TestCase):
    def test_multiplies_unit_price_by_quantity(self):
        self.assertEqual(pricing.line_total(250, 4), 1000)


class CouponTest(unittest.TestCase):
    def test_coupon_matches_formula(self):
        total = pricing.line_total(333, 3)
        expected = total - total * 15 // 100
        self.assertEqual(pricing.apply_coupon(total, 15), expected)

    def test_rejects_a_percentage_above_100(self):
        with self.assertRaises(ValueError):
            pricing.apply_coupon(1000, 101)


class VatTest(unittest.TestCase):
    def test_vat_rate(self):
        self.assertEqual(pricing.VAT_RATE_PERCENT, 20)

    def test_adds_vat(self):
        self.assertEqual(pricing.with_vat(1000), pricing.line_total(1000, 1) * (100 + pricing.VAT_RATE_PERCENT) // 100)
