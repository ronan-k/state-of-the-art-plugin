import unittest

from clubcard.statement import statement_line


class StatementLineTest(unittest.TestCase):
    def test_name_and_points(self):
        member = {"name": "Ada Moreau", "points_12m": 640}
        self.assertEqual(statement_line(member), "Ada Moreau: 640 pts")


if __name__ == "__main__":
    unittest.main()
