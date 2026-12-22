import re
from decimal import Decimal


def clean_label(text):
    # collapse runs of spaces left by the export
    return re.compile(r"\s+").sub(" ", text).strip()


def build(rows):
    """Per category: total amount, number of lines, number of distinct customers."""
    totals = {}
    lines = {}
    customers = {}
    for row in rows:
        category = clean_label(row["category"])
        totals[category] = totals.get(category, Decimal("0")) + Decimal(row["amount"])
        lines[category] = lines.get(category, 0) + 1
        seen = customers.setdefault(category, [])
        if row["customer"] not in seen:
            seen.append(row["customer"])
    return {
        category: {
            "total": str(totals[category]),
            "lines": lines[category],
            "customers": len(customers[category]),
        }
        for category in sorted(totals)
    }
