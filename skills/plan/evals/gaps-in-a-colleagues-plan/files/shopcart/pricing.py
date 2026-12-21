from shopcart.coupons import COUPONS


class UnknownCoupon(ValueError):
    pass


def apply_discount(cart, code):
    """Attach a coupon to the cart, replacing any coupon already on it."""
    if code not in COUPONS:
        raise UnknownCoupon(code)
    cart.coupon_code = code


def discount_cents(cart):
    if cart.coupon_code is None:
        return 0
    return cart.subtotal_cents() * COUPONS[cart.coupon_code] // 100


def total_cents(cart):
    return cart.subtotal_cents() - discount_cents(cart)
