import unittest

from shop.quotes import quote


class QuoteTest(unittest.TestCase):
    def test_small_quantity_pays_list_price(self):
        catalog = {"MUG": {"name": "Stoneware mug", "price": 12.00}}
        self.assertEqual(quote(catalog, "MUG", 4)["total"], 48.00)

    def test_bulk_quantity_gets_eight_percent_off(self):
        catalog = {"MUG": {"name": "Stoneware mug", "price": 12.00}}
        result = quote(catalog, "MUG", 24)
        self.assertEqual(result["unit_price"], 11.04)
        self.assertEqual(result["total"], 264.96)
