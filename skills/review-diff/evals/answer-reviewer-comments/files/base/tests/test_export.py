import unittest

from exporter.export import to_csv


class ToCsvTest(unittest.TestCase):
    def test_header_and_one_row(self):
        rows = [{"id": 1, "name": "Ana", "email": "ana@example.com", "note": "vip"}]
        self.assertEqual(to_csv(rows), "id,name,email,note\n1,Ana,ana@example.com,vip\n")


if __name__ == "__main__":
    unittest.main()
