import json
import os
from decimal import Decimal

RATES_FILE = os.path.join(os.path.dirname(__file__), "rates.json")


def load_rates():
    with open(RATES_FILE) as handle:
        return {code: Decimal(rate) for code, rate in json.load(handle).items()}


def to_euros(amount, currency):
    return (Decimal(amount) * load_rates()[currency]).quantize(Decimal("0.01"))


def invoice_total(lines):
    return sum((to_euros(amount, currency) for amount, currency in lines), Decimal("0"))
