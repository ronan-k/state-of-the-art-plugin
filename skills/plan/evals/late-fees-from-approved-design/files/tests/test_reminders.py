import datetime
import unittest

from ledger import db, invoices, reminders


class ReminderTests(unittest.TestCase):
    def setUp(self):
        self.conn = db.connect()
        self.invoice_id = invoices.create_invoice(
            self.conn, "Acme", 20000, datetime.date(2026, 3, 1)
        )

    def test_nothing_inside_grace(self):
        self.assertEqual(reminders.run(self.conn, datetime.date(2026, 3, 8)), 0)

    def test_first_reminder_after_grace(self):
        self.assertEqual(reminders.run(self.conn, datetime.date(2026, 3, 9)), 1)

    def test_no_second_reminder_before_interval(self):
        reminders.run(self.conn, datetime.date(2026, 3, 9))
        self.assertEqual(reminders.run(self.conn, datetime.date(2026, 3, 10)), 0)
        self.assertEqual(reminders.run(self.conn, datetime.date(2026, 3, 23)), 1)

    def test_paid_invoice_gets_nothing(self):
        invoices.mark_paid(self.conn, self.invoice_id, datetime.date(2026, 3, 5))
        self.assertEqual(reminders.run(self.conn, datetime.date(2026, 3, 20)), 0)


if __name__ == "__main__":
    unittest.main()
