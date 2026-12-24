def fetch_rows(store, limit=10000):
    """Rows of the store, oldest first. `limit=None` returns all of them."""
    rows = list(store)
    return rows if limit is None else rows[:limit]
