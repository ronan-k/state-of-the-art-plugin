"""Rows -> CSV text."""

import csv
import io

from exporter.columns import COLUMNS


def to_csv(rows, delimiter=","):
    buffer = io.StringIO()
    out = csv.writer(buffer, delimiter=delimiter)
    out.writerow(COLUMNS)
    out.writerows(rows)
    return buffer.getvalue()
