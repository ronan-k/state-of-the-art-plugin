"""Price arithmetic for the till. Every amount is an integer number of cents."""

VAT_RATE_PERCENT = 20


def line_total(unit_price_cents, qty):
    """Price of one line of the basket before any reduction."""
    return unit_price_cents * qty


def apply_coupon(total_cents, percent):
    """Take a percentage off a total. The reduction is rounded down to the cent."""
    if not 0 <= percent <= 100:
        raise ValueError("percent must be between 0 and 100")
    return total_cents - total_cents * percent // 100


def with_vat(net_cents):
    """Add VAT to a net amount. The tax is rounded down to the cent."""
    return net_cents + net_cents * VAT_RATE_PERCENT // 100
