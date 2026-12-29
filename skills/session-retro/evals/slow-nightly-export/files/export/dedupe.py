"""Remove rows that appear more than once across the account feeds."""


def key(row):
    return (row["date"], row["ref"], row["label"], row["amount"])


def dedupe(rows):
    """Keep the first occurrence of each row, in order."""
    seen = []
    kept = []
    for row in rows:
        k = key(row)
        if k not in seen:
            seen.append(k)
            kept.append(row)
    return kept
