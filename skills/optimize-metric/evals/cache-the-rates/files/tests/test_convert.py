import unittest
from decimal import Decimal

from invoicing.convert import invoice_total, load_rates, to_euros


class Convert(unittest.TestCase):
    def test_rates_are_decimals(self):
        self.assertEqual(load_rates()["USD"], Decimal("0.92"))

    def test_to_euros_rounds_to_cents(self):
        self.assertEqual(to_euros("10.00", "GBP"), Decimal("11.70"))

    def test_invoice_total(self):
        self.assertEqual(invoice_total([("100.00", "USD"), ("50.00", "EUR")]), Decimal("142.00"))
