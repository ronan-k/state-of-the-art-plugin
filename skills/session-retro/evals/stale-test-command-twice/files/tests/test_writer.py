import unittest

from export.writer import FIELDS, read_rows, write_rows

HEAD = "date,ref,label,amount\n"
ONE = "2026-12-01,R0001,Rent,-950.00\n"
TWO = "2026-12-03,R0002,Salary,2400.00\n"


class ReadRows(unittest.TestCase):
    def test_header_only(self):
        self.assertEqual(read_rows(HEAD), [])

    def test_one_row(self):
        self.assertEqual(read_rows(HEAD + ONE)[0]["ref"], "R0001")

    def test_two_rows(self):
        self.assertEqual(len(read_rows(HEAD + ONE + TWO)), 2)

    def test_amount_kept_as_text(self):
        self.assertEqual(read_rows(HEAD + ONE)[0]["amount"], "-950.00")

    def test_last_row_without_trailing_newline(self):
        self.assertEqual(len(read_rows(HEAD + ONE + TWO.rstrip("\n"))), 2)


class WriteRows(unittest.TestCase):
    def test_header_first(self):
        self.assertTrue(write_rows([]).startswith(",".join(FIELDS)))

    def test_ends_with_newline(self):
        self.assertTrue(write_rows(read_rows(HEAD + ONE)).endswith("\n"))

    def test_round_trip(self):
        self.assertEqual(write_rows(read_rows(HEAD + ONE + TWO)), HEAD + ONE + TWO)
