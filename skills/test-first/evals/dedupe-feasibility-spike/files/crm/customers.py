"""Reading the customer export."""
import csv


def load_customers(path):
    """Return the export as a list of dicts with keys id, name, city."""
    with open(path, newline="", encoding="utf-8") as handle:
        return [
            {"id": int(row["id"]), "name": row["name"].strip(), "city": row["city"].strip()}
            for row in csv.DictReader(handle)
        ]
