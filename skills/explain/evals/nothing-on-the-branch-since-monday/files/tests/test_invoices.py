import unittest

from billing.invoices import due_date_label, footer, invoice_number


class Invoices(unittest.TestCase):
    def test_invoice_number(self):
        self.assertEqual(invoice_number(2026, 42), "2026-00042")

    def test_due_date_label(self):
        self.assertEqual(due_date_label(0), "due on receipt")
        self.assertEqual(due_date_label(30), "due in 30 days")

    def test_footer(self):
        self.assertEqual(footer("Atelier Nord", "FR00123456789"), "Atelier Nord - VAT FR00123456789")
