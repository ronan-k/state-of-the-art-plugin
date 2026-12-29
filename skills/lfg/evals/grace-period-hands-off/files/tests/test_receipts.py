import unittest
from datetime import date

from library.receipts import fee_line

DUE = date(2026, 3, 10)


class FeeLineTest(unittest.TestCase):
    def test_on_time(self):
        self.assertEqual(fee_line(DUE, date(2026, 3, 9)), "Returned on time. Thank you!")

    def test_ten_days_late(self):
        self.assertEqual(fee_line(DUE, date(2026, 3, 20)), "Late fee (10 days late): 2.50")


if __name__ == "__main__":
    unittest.main()
