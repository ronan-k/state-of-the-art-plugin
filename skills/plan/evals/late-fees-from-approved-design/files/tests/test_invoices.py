import datetime
import unittest

from ledger import db, invoices


class InvoiceTests(unittest.TestCase):
    def setUp(self):
        self.conn = db.connect()

    def test_unpaid_excludes_paid(self):
        a = invoices.create_invoice(self.conn, "Acme", 20000, datetime.date(2026, 3, 1))
        b = invoices.create_invoice(self.conn, "Birch", 5000, datetime.date(2026, 3, 2))
        invoices.mark_paid(self.conn, a, datetime.date(2026, 3, 3))
        self.assertEqual([row["id"] for row in invoices.unpaid_invoices(self.conn)], [b])

    def test_days_overdue(self):
        invoices.create_invoice(self.conn, "Acme", 20000, datetime.date(2026, 3, 1))
        invoice = invoices.unpaid_invoices(self.conn)[0]
        self.assertEqual(invoices.days_overdue(invoice, datetime.date(2026, 3, 1)), 0)
        self.assertEqual(invoices.days_overdue(invoice, datetime.date(2026, 3, 20)), 19)


if __name__ == "__main__":
    unittest.main()
