import unittest

from firms.clients import clubs_of


class ClientsTest(unittest.TestCase):
    def test_clubs_of_a_firm_sorted(self):
        registry = {"Judo Nord": "Moreau", "Chorale": "Moreau", "Echecs": "Petit"}
        self.assertEqual(clubs_of("Moreau", registry), ["Chorale", "Judo Nord"])
