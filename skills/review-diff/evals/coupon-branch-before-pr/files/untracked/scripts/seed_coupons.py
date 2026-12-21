"""Load extra campaign coupons from a CSV file (code,percent,expires_on)."""
import csv
import sys
from datetime import date

from store.coupons import COUPONS, Coupon


def load(path):
    with open(path, newline="") as handle:
        for code, percent, expires_on in csv.reader(handle):
            COUPONS[code] = Coupon(code, int(percent), date.fromisoformat(expires_on))


if __name__ == "__main__":
    load(sys.argv[1])
    print(f"{len(COUPONS)} coupons loaded")
