from decimal import Decimal


def discount_on(subtotal, shipping, percent):
    # the percentage applies to the whole basket
    return ((subtotal + shipping) * Decimal(percent) / 100).quantize(Decimal("0.01"))
