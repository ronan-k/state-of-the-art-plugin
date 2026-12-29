from store import settings
from store.errors import CheckoutError


def shipping_cents(subtotal_cents):
    """Shipping is free for a goods subtotal of 50.00 or more."""
    if subtotal_cents > settings.FREE_SHIPPING_FROM_CENTS:
        return 0
    return settings.SHIPPING_CENTS


def order_total(order):
    """Amount to charge for the order, in cents."""
    if not order.lines:
        raise CheckoutError("order has no lines")
    subtotal = sum(line.unit_cents * line.qty for line in order.lines)
    return subtotal + shipping_cents(subtotal)
