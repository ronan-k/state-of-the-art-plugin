def reserve(stock, sku, qty):
    """Take `qty` units of `sku` out of `stock` (a dict of sku -> units)."""
    if qty <= 0:
        raise ValueError("quantity must be positive")
    if stock.get(sku, 0) < qty:
        raise ValueError(f"not enough stock for {sku}")
    stock[sku] -= qty
