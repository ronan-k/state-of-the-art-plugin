from store import settings
from store.checkout import order_total


def invoice_line(order):
    """One-line summary printed on the packing slip."""
    total = order_total(order)
    return f"Invoice {order.id}: {total / 100:.2f} {settings.CURRENCY}"
