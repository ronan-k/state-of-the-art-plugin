import unittest
from datetime import date

from library.fees import days_late, late_fee

DUE = date(2026, 3, 10)


class LateFeeTest(unittest.TestCase):
    def test_on_time_is_free(self):
        self.assertEqual(late_fee(DUE, date(2026, 3, 10)), 0)

    def test_early_is_free(self):
        self.assertEqual(late_fee(DUE, date(2026, 3, 1)), 0)
        self.assertEqual(days_late(DUE, date(2026, 3, 1)), 0)

    def test_ten_days_late(self):
        self.assertEqual(late_fee(DUE, date(2026, 3, 20)), 250)

    def test_fee_is_capped(self):
        self.assertEqual(late_fee(DUE, date(2026, 6, 10)), 1000)


if __name__ == "__main__":
    unittest.main()
