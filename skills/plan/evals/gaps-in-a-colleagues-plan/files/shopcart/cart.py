class Cart:
    """Lines of (sku, unit price in cents, quantity) and at most one coupon code."""

    def __init__(self):
        self.lines = []
        self.coupon_code = None

    def add(self, sku, unit_cents, quantity=1):
        self.lines.append((sku, unit_cents, quantity))

    def subtotal_cents(self):
        return sum(unit * qty for _, unit, qty in self.lines)
