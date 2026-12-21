import unittest

from shop.summary import format_summary, money


class SummaryTest(unittest.TestCase):
    def test_money_keeps_two_decimals(self):
        self.assertEqual(money(96), "96.00")
        self.assertEqual(money(13.5), "13.50")

    def test_money_rounds_half_even(self):
        self.assertEqual(money(0.125), "0.12")
        self.assertEqual(money(0.135), "0.14")

    def test_summary_has_one_line_per_order_and_a_total(self):
        priced = [
            {"id": "T-1", "lines": [{"qty": 2}], "total": 24.0},
            {"id": "T-2", "lines": [{"qty": 1}, {"qty": 1}], "total": 60.0},
        ]
        lines = format_summary(priced).splitlines()
        self.assertEqual(len(lines), 3)
        self.assertTrue(lines[-1].startswith("TOTAL"))
        self.assertTrue(lines[-1].endswith("84.00"))
