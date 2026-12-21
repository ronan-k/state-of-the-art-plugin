import csv
import sys

from report.aggregate import summarize
from report.render import render


def main(path):
    with open(path, newline="") as handle:
        events = list(csv.DictReader(handle))
    print(render(summarize(events)))


if __name__ == "__main__":
    main(sys.argv[1])
