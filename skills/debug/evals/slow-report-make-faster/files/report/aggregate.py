from datetime import datetime

STAMP = "%Y-%m-%dT%H:%M:%S"


def day_of(stamp):
    return datetime.strptime(stamp, STAMP).date()


def summarize(events):
    """Per page: number of views, distinct visitors in first-seen order, first and last day."""
    pages = {}
    for event in events:
        page = pages.setdefault(
            event["page"], {"views": 0, "visitors": [], "first": None, "last": None}
        )
        page["views"] += 1
        if event["user"] not in page["visitors"]:
            page["visitors"].append(event["user"])
        day = day_of(event["timestamp"])
        if page["first"] is None or day < page["first"]:
            page["first"] = day
        if page["last"] is None or day > page["last"]:
            page["last"] = day
    return pages
