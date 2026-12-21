import unittest
from datetime import date

from report.aggregate import summarize
from report.render import render

EVENTS = [
    {"timestamp": "2026-11-03T09:00:00", "page": "/pricing", "user": "u2"},
    {"timestamp": "2026-11-01T08:30:00", "page": "/pricing", "user": "u1"},
    {"timestamp": "2026-11-03T09:05:00", "page": "/pricing", "user": "u2"},
    {"timestamp": "2026-11-02T10:00:00", "page": "/docs", "user": "u3"},
]


class SummarizeTest(unittest.TestCase):
    def test_counts_views_and_distinct_visitors(self):
        pages = summarize(EVENTS)
        self.assertEqual(pages["/pricing"]["views"], 3)
        self.assertEqual(len(pages["/pricing"]["visitors"]), 2)
        self.assertEqual(pages["/docs"]["views"], 1)

    def test_visitors_keep_first_seen_order(self):
        self.assertEqual(list(summarize(EVENTS)["/pricing"]["visitors"]), ["u2", "u1"])

    def test_first_and_last_day(self):
        page = summarize(EVENTS)["/pricing"]
        self.assertEqual(page["first"], date(2026, 11, 1))
        self.assertEqual(page["last"], date(2026, 11, 3))

    def test_render_names_the_newest_visitor(self):
        text = render(summarize(EVENTS))
        self.assertTrue(text.splitlines()[-1].endswith("/pricing: u1"))
