from decimal import Decimal


def calc(lines):
    """Total of an order: quantity times unit price, summed."""
    return sum((Decimal(price) * quantity for _, quantity, price in lines), Decimal("0"))


def calc_tax(amount):
    return (amount * Decimal("0.20")).quantize(Decimal("0.01"))


def recalc_all(orders):
    # calc each order again after a price change
    return {name: calc(lines) for name, lines in orders.items()}
