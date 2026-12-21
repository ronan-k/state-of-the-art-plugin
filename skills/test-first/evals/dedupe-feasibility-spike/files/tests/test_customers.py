import os
import tempfile
import unittest

from crm.customers import load_customers


class LoadCustomersTest(unittest.TestCase):
    def test_reads_rows_and_strips_spaces(self):
        with tempfile.TemporaryDirectory() as folder:
            path = os.path.join(folder, "c.csv")
            with open(path, "w", encoding="utf-8") as handle:
                handle.write("id,name,city\n7, Ada Byron ,Leeds\n")
            self.assertEqual(
                load_customers(path),
                [{"id": 7, "name": "Ada Byron", "city": "Leeds"}],
            )
