from decimal import Decimal

from .discount import discount_on
from .tax import tax_on


def total(subtotal, shipping, percent=0):
    subtotal, shipping = Decimal(subtotal), Decimal(shipping)
    net = subtotal + shipping - discount_on(subtotal, shipping, percent)
    return net + tax_on(net)
