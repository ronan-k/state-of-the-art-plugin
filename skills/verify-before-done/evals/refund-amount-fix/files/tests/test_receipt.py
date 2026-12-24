import unittest

from tally.receipt import receipt_line, render_receipt


class ReceiptTest(unittest.TestCase):
    def test_line_is_right_aligned(self):
        line = receipt_line("Coffee", 350)
        self.assertEqual(len(line), 32)
        self.assertTrue(line.endswith("3.50"))

    def test_total_is_last_line(self):
        text = render_receipt([("Coffee", 350), ("Bagel", 420)])
        self.assertTrue(text.splitlines()[-1].endswith("7.70"))


if __name__ == "__main__":
    unittest.main()
