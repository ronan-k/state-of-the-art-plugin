COUPONS = {"WINTER10": 0.10}


def apply_coupon(entry, code):
    """Return the catalog entry priced for this coupon code."""
    rate = COUPONS.get(code, 0)
    if rate:
        entry["price"] = round(entry["price"] * (1 - rate), 2)
    return entry


def price_order(order, catalog):
    lines = []
    for item in order["items"]:
        entry = apply_coupon(catalog[item["sku"]], order.get("coupon"))
        lines.append(
            {
                "sku": item["sku"],
                "name": entry["name"],
                "qty": item["qty"],
                "unit_price": entry["price"],
                "line_total": entry["price"] * item["qty"],
            }
        )
    return {
        "id": order["id"],
        "lines": lines,
        "total": sum(line["line_total"] for line in lines),
    }
