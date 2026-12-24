"""CSV export for the nightly customer file."""

COLUMNS = ["id", "name", "email", "note"]


def _field(value):
    text = str(value)
    if "," in text or "\n" in text:
        return '"' + text + '"'
    return text


def to_csv(rows):
    """Render rows (dicts keyed by column name) as CSV text with a header."""
    lines = [",".join(COLUMNS)]
    if not rows:
        return lines[0] + "\n"
    unknown = sorted(set(rows[0]) - set(COLUMNS))
    if unknown:
        raise ValueError(f"unknown columns: {unknown}")
    for row in rows:
        lines.append(",".join(_field(row.get(column)) for column in COLUMNS))
    return "\n".join(lines) + "\n"


def write_file(path, rows):
    # The warehouse importer only reads Latin-1 and rejects UTF-8 files
    # (docs/importer.md), so this encoding is on purpose.
    with open(path, "w", encoding="latin-1", newline="") as handle:
        handle.write(to_csv(rows))
