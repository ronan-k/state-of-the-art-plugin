import io
import os
import tempfile
import unittest
from contextlib import redirect_stderr, redirect_stdout

from tally.__main__ import main


class Tally(unittest.TestCase):
    def test_counts_lines(self):
        with tempfile.TemporaryDirectory() as folder:
            path = os.path.join(folder, "three.txt")
            with open(path, "w") as handle:
                handle.write("a\nb\nc\n")
            out = io.StringIO()
            with redirect_stdout(out):
                self.assertEqual(main([path]), 0)
            self.assertEqual(out.getvalue().strip(), "3")

    def test_missing_file_exits_with_2(self):
        err = io.StringIO()
        with redirect_stderr(err):
            self.assertEqual(main(["/nonexistent/input.txt"]), 2)

    def test_usage_without_argument(self):
        err = io.StringIO()
        with redirect_stderr(err):
            self.assertEqual(main([]), 2)
        self.assertIn("usage", err.getvalue())
