BULK_THRESHOLD = 10
BULK_RATE = 0.08


def quote(catalog, sku, qty):
    """Wholesale quote: 8% off the unit price from ten units up."""
    entry = catalog[sku]
    if qty >= BULK_THRESHOLD:
        entry["price"] = round(entry["price"] * (1 - BULK_RATE), 2)
    return {
        "sku": sku,
        "qty": qty,
        "unit_price": entry["price"],
        "total": round(entry["price"] * qty, 2),
    }
