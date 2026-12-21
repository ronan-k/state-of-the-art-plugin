import unittest

from store.checkout import order_total, shipping_cents
from store.errors import CheckoutError
from store.models import Line, Order


class ShippingTest(unittest.TestCase):
    def test_small_order_pays_shipping(self):
        self.assertEqual(shipping_cents(4999), 490)

    def test_large_order_ships_free(self):
        self.assertEqual(shipping_cents(6000), 0)


class OrderTotalTest(unittest.TestCase):
    def test_total_adds_shipping(self):
        order = Order("o-1", "ana", [Line("mug", 1200, 2)])
        self.assertEqual(order_total(order), 2400 + 490)

    def test_empty_order_is_refused(self):
        with self.assertRaises(CheckoutError):
            order_total(Order("o-2", "ana", []))


if __name__ == "__main__":
    unittest.main()
