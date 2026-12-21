from datetime import date

from store import settings
from store.coupons import discount_cents, find
from store.errors import CheckoutError


def shipping_cents(subtotal_cents):
    """Shipping is free for a goods subtotal of 50.00 or more."""
    if subtotal_cents > settings.FREE_SHIPPING_FROM_CENTS:
        return 0
    return settings.SHIPPING_CENTS


def order_total(order, today=None):
    """Breakdown of what to charge for the order, all amounts in cents."""
    if not order.lines:
        raise CheckoutError("order has no lines")
    today = today or date.today()
    subtotal = sum(line.unit_cents * line.qty for line in order.lines)
    discount = 0
    if order.coupon_code:
        try:
            coupon = find(order.coupon_code)
        except KeyError:
            raise CheckoutError(f"unknown coupon {order.coupon_code!r}") from None
        discount = discount_cents(coupon, subtotal, today)
    shipping = shipping_cents(subtotal)
    return {
        "subtotal": subtotal,
        "discount": discount,
        "shipping": shipping,
        "total": subtotal - discount + shipping,
    }
