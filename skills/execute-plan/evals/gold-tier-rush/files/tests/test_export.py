import unittest

from clubcard.export import members_to_rows


class MembersToRowsTest(unittest.TestCase):
    def test_one_row_per_member(self):
        members = [{"name": "Ada Moreau", "points_12m": 640}]
        self.assertEqual(members_to_rows(members), [["Ada Moreau", 640]])


if __name__ == "__main__":
    unittest.main()
