import csv
import sys
import time

from .dedupe import dedupe

FIELDS = ["date", "ref", "label", "amount"]


def log(message):
    print(time.strftime("%Y-%m-%d %H:%M:%S"), message, flush=True)


def main(source, target):
    log("start")
    with open(source, newline="", encoding="utf-8") as f:
        rows = list(csv.DictReader(f))
    log(f"read done: {len(rows):,} rows")
    kept = dedupe(rows)
    log(f"dedupe done: {len(rows) - len(kept):,} duplicates removed")
    with open(target, "w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=FIELDS)
        writer.writeheader()
        writer.writerows(kept)
    log(f"write done: {len(kept):,} rows")


main(sys.argv[1], sys.argv[2])
