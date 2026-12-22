import json
import os
import tempfile
import unittest

from salesreport.build import build, clean_label
from salesreport.load import load

ROWS = [
    {"category": "Hardware", "customer": "C1", "amount": "10.50"},
    {"category": "Hardware", "customer": "C1", "amount": "4.50"},
    {"category": "Hardware", "customer": "C2", "amount": "1.00"},
    {"category": "Software  licences", "customer": "C1", "amount": "99.99"},
]


class Build(unittest.TestCase):
    def test_totals_lines_and_distinct_customers(self):
        summary = build(ROWS)
        self.assertEqual(summary["Hardware"], {"total": "16.00", "lines": 3, "customers": 2})

    def test_label_is_cleaned(self):
        self.assertIn("Software licences", build(ROWS))
        self.assertEqual(clean_label("  Software   licences "), "Software licences")

    def test_categories_are_sorted(self):
        self.assertEqual(list(build(ROWS)), ["Hardware", "Software licences"])


class Load(unittest.TestCase):
    def test_one_object_per_line(self):
        with tempfile.TemporaryDirectory() as folder:
            path = os.path.join(folder, "export.jsonl")
            with open(path, "w") as handle:
                for row in ROWS:
                    handle.write(json.dumps(row) + "\n")
            self.assertEqual(load(path), ROWS)
