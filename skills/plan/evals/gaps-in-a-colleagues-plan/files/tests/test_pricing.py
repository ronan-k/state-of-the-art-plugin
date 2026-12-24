import unittest

from shopcart import pricing, store
from shopcart.cart import Cart


def cart_of(cents):
    cart = Cart()
    cart.add("sku-1", cents)
    return cart


class PricingTests(unittest.TestCase):
    def test_no_coupon(self):
        self.assertEqual(pricing.total_cents(cart_of(10000)), 10000)

    def test_one_coupon(self):
        cart = cart_of(10000)
        pricing.apply_discount(cart, "SPRING15")
        self.assertEqual(pricing.total_cents(cart), 8500)

    def test_second_coupon_replaces_first(self):
        cart = cart_of(10000)
        pricing.apply_discount(cart, "SPRING15")
        pricing.apply_discount(cart, "WELCOME10")
        self.assertEqual(pricing.total_cents(cart), 9000)

    def test_unknown_coupon(self):
        with self.assertRaises(pricing.UnknownCoupon):
            pricing.apply_discount(cart_of(10000), "NOPE")


class StoreTests(unittest.TestCase):
    def test_order_keeps_coupon_and_total(self):
        conn = store.connect()
        cart = cart_of(10000)
        pricing.apply_discount(cart, "VIP25")
        order_id = store.save_order(conn, cart)
        row = conn.execute("SELECT * FROM orders WHERE id = ?", (order_id,)).fetchone()
        self.assertEqual((row["coupon_code"], row["total_cents"]), ("VIP25", 7500))


if __name__ == "__main__":
    unittest.main()
