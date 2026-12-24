"""Percent-off coupon codes (SHOP-212)."""
from dataclasses import dataclass
from datetime import date

from store import settings
from store.dates import is_past
from store.errors import CheckoutError


@dataclass(frozen=True)
class Coupon:
    code: str
    percent: int
    expires_on: date

    def __post_init__(self):
        if not 0 < self.percent <= settings.MAX_COUPON_PERCENT:
            raise ValueError(f"coupon {self.code}: percent out of range")


COUPONS = {
    coupon.code: coupon
    for coupon in (
        Coupon("WELCOME10", 10, date(2030, 12, 31)),
        Coupon("SPRING20", 20, date(2026, 5, 31)),
        Coupon("TEAM50", 50, date(2030, 12, 31)),
    )
}


def find(code):
    """Return the coupon for `code`, ignoring case and surrounding spaces."""
    return COUPONS[code.strip().upper()]


def discount_cents(coupon, subtotal_cents, today):
    """Discount in cents for a goods subtotal, rounded down."""
    if is_past(coupon.expires_on, today):
        raise CheckoutError(f"coupon {coupon.code} expired on {coupon.expires_on}")
    return subtotal_cents * coupon.percent // 100
