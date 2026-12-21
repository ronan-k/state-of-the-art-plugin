import os
import tempfile
import unittest

from stock.importer import load, parse_quantity


def write(text):
    handle = tempfile.NamedTemporaryFile("w", suffix=".csv", delete=False, newline="")
    handle.write(text)
    handle.close()
    return handle.name


class ImporterTest(unittest.TestCase):
    def load_text(self, text):
        path = write(text)
        self.addCleanup(os.remove, path)
        return load(path)

    def test_sku_is_trimmed_and_upper_cased(self):
        items, _ = self.load_text("sku,quantity,price\n ab-12 ,3,4.50\n")
        self.assertEqual(list(items), ["AB-12"])

    def test_a_repeated_sku_keeps_the_last_line(self):
        items, _ = self.load_text("sku,quantity,price\nAB-12,3,4.50\nAB-12,7,4.50\n")
        self.assertEqual(items["AB-12"]["quantity"], 7)

    def test_an_empty_quantity_is_zero(self):
        self.assertEqual(parse_quantity(""), 0)

    def test_a_line_without_sku_is_reported_and_the_rest_imported(self):
        items, errors = self.load_text("sku,quantity,price\n,3,4.50\nCD-34,1,2.00\n")
        self.assertEqual(list(items), ["CD-34"])
        self.assertEqual(errors, ["line 1: missing sku"])

    def test_thousands_separators_in_quantities(self):
        self.assertEqual(parse_quantity("1 200"), 1200)
        self.assertEqual(parse_quantity("1,200"), 1200)

    def test_blank_lines_are_skipped(self):
        items, errors = self.load_text("sku,quantity,price\nAB-12,3,4.50\n,,\nCD-34,1,2.00\n")
        self.assertEqual(sorted(items), ["AB-12", "CD-34"])
        self.assertEqual(errors, [])
