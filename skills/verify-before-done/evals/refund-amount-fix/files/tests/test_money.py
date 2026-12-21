import unittest

from tally.money import format_amount


class FormatAmountTest(unittest.TestCase):
    def test_whole_amount(self):
        self.assertEqual(format_amount(1200), "12.00")

    def test_amount_with_cents(self):
        self.assertEqual(format_amount(1250), "12.50")

    def test_less_than_one(self):
        self.assertEqual(format_amount(5), "0.05")

    def test_zero(self):
        self.assertEqual(format_amount(0), "0.00")


if __name__ == "__main__":
    unittest.main()
