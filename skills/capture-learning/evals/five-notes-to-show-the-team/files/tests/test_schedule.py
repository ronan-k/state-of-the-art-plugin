import unittest
from datetime import datetime

from remind.schedule import send_due


class SendDueTest(unittest.TestCase):
    def test_a_past_reminder_is_due(self):
        reminders = [{"at": datetime(2026, 12, 1, 8, 0), "text": "call"}]
        self.assertEqual(len(send_due(reminders, now=datetime(2026, 12, 1, 9, 0))), 1)

    def test_a_future_reminder_is_not_due(self):
        reminders = [{"at": datetime(2026, 12, 1, 10, 0), "text": "call"}]
        self.assertEqual(send_due(reminders, now=datetime(2026, 12, 1, 9, 0)), [])
