from decimal import Decimal, ROUND_HALF_UP

RATE = Decimal("0.20")


def tax_on(amount):
    return (amount * RATE).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)
