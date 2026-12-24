import unittest

from shop.pricing import price_order


def catalog():
    return {
        "MUG": {"name": "Stoneware mug", "price": 12.00},
        "TEAPOT": {"name": "Cast iron teapot", "price": 48.00},
    }


class PriceOrderTest(unittest.TestCase):
    def test_plain_order(self):
        order = {"id": "T-1", "items": [{"sku": "TEAPOT", "qty": 2}, {"sku": "MUG", "qty": 1}]}
        self.assertEqual(price_order(order, catalog())["total"], 108.00)

    def test_coupon_takes_ten_percent(self):
        order = {"id": "T-2", "coupon": "WINTER10", "items": [{"sku": "TEAPOT", "qty": 1}]}
        self.assertEqual(price_order(order, catalog())["total"], 43.20)

    def test_unknown_coupon_is_ignored(self):
        order = {"id": "T-3", "coupon": "NOPE", "items": [{"sku": "MUG", "qty": 3}]}
        self.assertEqual(price_order(order, catalog())["total"], 36.00)
