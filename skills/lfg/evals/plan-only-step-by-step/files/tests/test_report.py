import os
import unittest

from report import build_report, load_orders, money, render_text

DATA = os.path.join(os.path.dirname(__file__), "..", "data", "orders.csv")


class ReportTest(unittest.TestCase):
    def setUp(self):
        self.report = build_report(load_orders(DATA))

    def test_groups_by_customer(self):
        names = [row["customer"] for row in self.report["rows"]]
        self.assertEqual(names, ['Acme "Tools" Ltd', "Dupont, Marie", "Northwind Traders"])

    def test_totals(self):
        self.assertEqual(self.report["rows"][1]["total_cents"], 15500)
        self.assertEqual(self.report["grand_total_cents"], 86749)

    def test_text_has_total_line(self):
        self.assertIn("TOTAL", render_text(self.report).splitlines()[-1])
        self.assertEqual(money(86749), "867.49")


if __name__ == "__main__":
    unittest.main()
