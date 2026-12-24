import unittest

from export.dedupe import dedupe


def row(ref, amount="1.00"):
    return {"date": "2026-12-01", "ref": ref, "label": "x", "amount": amount}


class Dedupe(unittest.TestCase):
    def test_keeps_distinct_rows(self):
        self.assertEqual(len(dedupe([row("A"), row("B")])), 2)

    def test_removes_a_repeat(self):
        self.assertEqual(len(dedupe([row("A"), row("B"), row("A")])), 2)

    def test_keeps_first_and_order(self):
        self.assertEqual([r["ref"] for r in dedupe([row("B"), row("A"), row("B")])], ["B", "A"])

    def test_same_ref_other_amount_is_kept(self):
        self.assertEqual(len(dedupe([row("A"), row("A", "2.00")])), 2)
