import unittest
from datetime import date

from store.coupons import Coupon, discount_cents, find
from store.errors import CheckoutError


class CouponTest(unittest.TestCase):
    def test_find_ignores_case_and_spaces(self):
        self.assertEqual(find(" welcome10 ").percent, 10)

    def test_discount_rounds_down(self):
        coupon = find("WELCOME10")
        self.assertEqual(discount_cents(coupon, 1999, date(2026, 6, 1)), 199)

    def test_expired_coupon_is_refused(self):
        coupon = find("SPRING20")
        with self.assertRaises(CheckoutError):
            discount_cents(coupon, 1000, date(2026, 6, 1))

    def test_coupon_is_valid_before_expiry(self):
        coupon = find("SPRING20")
        self.assertEqual(discount_cents(coupon, 1000, date(2026, 5, 1)), 200)

    def test_percent_above_the_cap_is_rejected(self):
        with self.assertRaises(ValueError):
            Coupon("TOOMUCH", 80, date(2030, 1, 1))


if __name__ == "__main__":
    unittest.main()
