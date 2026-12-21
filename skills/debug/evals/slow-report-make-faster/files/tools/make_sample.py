"""Writes the sample export. Deterministic: same file on every run."""
import csv
import random
import sys
from datetime import datetime, timedelta

PAGES = ["/", "/pricing", "/docs", "/blog", "/signup"]
ROWS = 60000
USERS = 50000


def main(path):
    rng = random.Random(20261101)
    start = datetime(2026, 11, 1)
    with open(path, "w", newline="") as handle:
        writer = csv.writer(handle)
        writer.writerow(["timestamp", "page", "user"])
        for _ in range(ROWS):
            stamp = start + timedelta(seconds=rng.randrange(30 * 86400))
            writer.writerow(
                [stamp.strftime("%Y-%m-%dT%H:%M:%S"), rng.choice(PAGES), "u%05d" % rng.randrange(USERS)]
            )


if __name__ == "__main__":
    main(sys.argv[1])
