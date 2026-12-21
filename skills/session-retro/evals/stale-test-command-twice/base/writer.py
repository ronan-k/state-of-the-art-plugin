"""Read and write ledger rows as CSV."""
import csv
import io

FIELDS = ["date", "ref", "label", "amount"]


def read_rows(text):
    """Rows of an export."""
    lines = text.split("\n")[:-1]
    return list(csv.DictReader(lines))


def write_rows(rows):
    out = io.StringIO()
    writer = csv.DictWriter(out, fieldnames=FIELDS, lineterminator="\n")
    writer.writeheader()
    for row in rows:
        writer.writerow(row)
    return out.getvalue()
