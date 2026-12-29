import datetime
import unittest

from exporter.fields import FIELDS
from exporter.rows import order_to_row


class OrderToRowTest(unittest.TestCase):
    def test_row_follows_field_order(self):
        order = {
            "id": "A-17",
            "customer": {"name": "Okafor Ltd"},
            "placed_at": datetime.date(2026, 3, 9),
            "total": 120.5,
        }
        row = order_to_row(order)
        self.assertEqual(len(row), len(FIELDS))
        self.assertEqual(row[0], "A-17")


if __name__ == "__main__":
    unittest.main()
