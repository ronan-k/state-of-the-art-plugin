import os
import tempfile
import unittest
from datetime import datetime

from remind.export import export_csv


class ExportTest(unittest.TestCase):
    def test_export_writes_one_line_per_reminder(self):
        store = [{"at": datetime(2026, 12, 1, 8, 0), "text": "call"} for _ in range(3)]
        path = tempfile.mktemp(suffix=".csv")
        self.addCleanup(os.remove, path)
        self.assertEqual(export_csv(store, path), 3)
