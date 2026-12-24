import unittest
from datetime import date

from store.checkout import order_total, shipping_cents
from store.errors import CheckoutError
from store.models import Line, Order

TODAY = date(2026, 6, 1)


class ShippingTest(unittest.TestCase):
    def test_small_order_pays_shipping(self):
        self.assertEqual(shipping_cents(4999), 490)

    def test_large_order_ships_free(self):
        self.assertEqual(shipping_cents(6000), 0)


class OrderTotalTest(unittest.TestCase):
    def test_total_adds_shipping(self):
        order = Order("o-1", "ana", [Line("mug", 1200, 2)])
        self.assertEqual(order_total(order, TODAY)["total"], 2400 + 490)

    def test_empty_order_is_refused(self):
        with self.assertRaises(CheckoutError):
            order_total(Order("o-2", "ana", []))

    def test_coupon_reduces_the_total(self):
        order = Order("o-3", "ana", [Line("mug", 1200, 2)], coupon_code="welcome10")
        self.assertEqual(
            order_total(order, TODAY),
            {"subtotal": 2400, "discount": 240, "shipping": 490, "total": 2650},
        )

    def test_unknown_coupon_is_refused(self):
        order = Order("o-4", "ana", [Line("mug", 1200, 2)], coupon_code="NOPE")
        with self.assertRaises(CheckoutError):
            order_total(order, TODAY)

    def test_expired_coupon_is_refused(self):
        order = Order("o-5", "ana", [Line("mug", 1200, 2)], coupon_code="SPRING20")
        with self.assertRaises(CheckoutError):
            order_total(order, TODAY)


if __name__ == "__main__":
    unittest.main()
