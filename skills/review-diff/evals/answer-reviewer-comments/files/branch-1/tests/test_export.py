import unittest

from exporter.export import to_csv


class ToCsvTest(unittest.TestCase):
    def test_header_and_one_row(self):
        rows = [{"id": 1, "name": "Ana", "email": "ana@example.com", "note": "vip"}]
        self.assertEqual(to_csv(rows), "id,name,email,note\n1,Ana,ana@example.com,vip\n")

    def test_field_with_comma_is_quoted(self):
        rows = [{"id": 2, "name": "Diaz, Ana", "email": "ana@example.com", "note": "vip"}]
        self.assertEqual(to_csv(rows), 'id,name,email,note\n2,"Diaz, Ana",ana@example.com,vip\n')

    def test_unknown_column_is_refused(self):
        with self.assertRaises(ValueError):
            to_csv([{"id": 3, "name": "Ana", "phone": "555"}])


if __name__ == "__main__":
    unittest.main()
