import unittest

from clubcard.points import points_for


class PointsForTest(unittest.TestCase):
    def test_one_point_per_two_euros(self):
        self.assertEqual(points_for(10), 5)
        self.assertEqual(points_for(11.99), 5)
        self.assertEqual(points_for(1.5), 0)


if __name__ == "__main__":
    unittest.main()
