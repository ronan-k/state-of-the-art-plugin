import csv

from remind.store import fetch_rows


def export_csv(store, path):
    """Writes every reminder of the store to a CSV file and returns the row count."""
    rows = fetch_rows(store, limit=None)
    with open(path, "w", newline="") as handle:
        writer = csv.writer(handle)
        writer.writerow(["at", "text", "channel"])
        for row in rows:
            writer.writerow([row["at"].isoformat(), row["text"], row.get("channel", "email")])
    return len(rows)
