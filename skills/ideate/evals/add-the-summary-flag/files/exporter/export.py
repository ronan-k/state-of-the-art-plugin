import csv
from decimal import Decimal


def format_date(text):
    # ISO date as stored; see docs/decisions.md for the cost of this step on big files
    return text


def totals(rows):
    """Total in, total out and balance of the rows."""
    amounts = [Decimal(row["amount"]) for row in rows]
    total_in = sum((a for a in amounts if a > 0), Decimal("0"))
    total_out = sum((a for a in amounts if a < 0), Decimal("0"))
    return {"in": total_in, "out": total_out, "balance": total_in + total_out}


def export_csv(rows, path):
    with open(path, "w", newline="") as handle:
        writer = csv.writer(handle, delimiter=";")
        writer.writerow(["date", "label", "amount"])
        for row in rows:
            writer.writerow([format_date(row["date"]), row["label"], row["amount"]])
