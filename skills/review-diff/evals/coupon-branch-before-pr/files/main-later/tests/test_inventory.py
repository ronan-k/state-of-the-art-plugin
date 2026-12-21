import unittest

from store.inventory import reserve


class ReserveTest(unittest.TestCase):
    def test_reserve_takes_units(self):
        stock = {"mug": 5}
        reserve(stock, "mug", 2)
        self.assertEqual(stock["mug"], 3)

    def test_reserve_refuses_more_than_stock(self):
        with self.assertRaises(ValueError):
            reserve({"mug": 1}, "mug", 2)

    def test_reserve_refuses_zero_or_negative(self):
        with self.assertRaises(ValueError):
            reserve({"mug": 5}, "mug", -3)


if __name__ == "__main__":
    unittest.main()
