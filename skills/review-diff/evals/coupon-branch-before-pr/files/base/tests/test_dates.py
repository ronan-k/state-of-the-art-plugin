import unittest
from datetime import date

from store.dates import days_between, is_past


class DatesTest(unittest.TestCase):
    def test_yesterday_is_past(self):
        self.assertTrue(is_past(date(2026, 3, 9), date(2026, 3, 10)))

    def test_tomorrow_is_not_past(self):
        self.assertFalse(is_past(date(2026, 3, 11), date(2026, 3, 10)))

    def test_days_between(self):
        self.assertEqual(days_between(date(2026, 3, 1), date(2026, 3, 10)), 9)


if __name__ == "__main__":
    unittest.main()
