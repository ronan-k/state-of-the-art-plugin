"""Import summary: python3 -m importer <export.csv>"""
import csv
import sys

from importer.dedupe import find_duplicates
from importer.parse import parse_row


def main(path):
    with open(path, newline="") as handle:
        lines = [parse_row(row) for row in csv.DictReader(handle)]
    print(f"{len(lines)} lines read")
    for group in find_duplicates(lines):
        print(f"appears {len(group)} times: {group[0]['date']} {group[0]['amount']} {group[0]['label']}")


if __name__ == "__main__":
    main(sys.argv[1])
