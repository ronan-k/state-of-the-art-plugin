import json


def load_catalog(path):
    """Read the price list once; the result is shared by the whole run."""
    with open(path) as handle:
        rows = json.load(handle)
    return {row["sku"]: {"name": row["name"], "price": row["price"]} for row in rows}
