"""CSV export for the nightly customer file."""

COLUMNS = ["id", "name", "email", "note"]


def to_csv(rows):
    """Render rows (dicts keyed by column name) as CSV text with a header."""
    lines = [",".join(COLUMNS)]
    for row in rows:
        lines.append(",".join(str(row.get(column)) for column in COLUMNS))
    return "\n".join(lines) + "\n"


def write_file(path, rows):
    with open(path, "w", newline="") as handle:
        handle.write(to_csv(rows))
