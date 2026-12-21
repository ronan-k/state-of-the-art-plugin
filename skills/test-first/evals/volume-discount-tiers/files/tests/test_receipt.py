import unittest

from shop import receipt


class FormatLineTest(unittest.TestCase):
    def test_amount_is_right_aligned_to_the_width(self):
        self.assertEqual(
            receipt.format_line("Apples", 3, 450, width=20),
            "3 x Apples      4.50",
        )

    def test_long_item_name_is_cut_to_fit_the_width(self):
        line = receipt.format_line("Heirloom tomatoes, mixed crate", 2, 1250, width=20)
        self.assertEqual(len(line), 20)
        self.assertTrue(line.endswith("12.50"))
