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

    def test_same_reference_with_different_labels_is_a_duplicate(self):
        lines = [
            line("2026-12-01", "-12.50", "CARTE 30/11 MONOP", "R1001"),
            line("2026-12-01", "-12.50", "CB MONOP 30/11", "R1001"),
        ]
        self.assertEqual(len(find_duplicates(lines)), 1)

    def test_label_case_is_ignored_without_reference(self):
        lines = [line("2026-12-03", "-40.00", "RETRAIT DAB"), line("2026-12-03", "-40.00", "Retrait DAB")]
        self.assertEqual(len(find_duplicates(lines)), 1)


if __name__ == "__main__":
    unittest.main()
