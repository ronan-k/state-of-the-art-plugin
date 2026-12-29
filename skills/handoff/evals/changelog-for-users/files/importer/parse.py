"""One row of a bank export to one ledger line."""
from decimal import Decimal


def parse_amount(text):
    return Decimal(text.replace("\u00a0", "").replace(" ", "").replace(",", "."))


def parse_row(row):
    return {
        "date": row["date"],
        "amount": parse_amount(row["amount"]),
        "label": row["label"].strip(),
        "ref": (row.get("ref") or "").strip(),
    }
