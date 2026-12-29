import unittest
from decimal import Decimal

from importer.dedupe import find_duplicates


def line(date, amount, label, ref=""):
    return {"date": date, "amount": Decimal(amount), "label": label, "ref": ref}


class FindDuplicatesTest(unittest.TestCase):
    def test_identical_lines_are_duplicates(self):
        lines = [line("2026-12-03", "-40.00", "RETRAIT DAB"), line("2026-12-03", "-40.00", "RETRAIT DAB")]
        self.assertEqual(len(find_duplicates(lines)), 1)

    def test_different_amounts_are_not_duplicates(self):
        lines = [line("2026-12-03", "-40.00", "RETRAIT DAB"), line("2026-12-03", "-60.00", "RETRAIT DAB")]
        self.assertEqual(find_duplicates(lines), [])

    def test_no_lines_gives_no_duplicates(self):
        self.assertEqual(find_duplicates([]), [])


if __name__ == "__main__":
    unittest.main()
