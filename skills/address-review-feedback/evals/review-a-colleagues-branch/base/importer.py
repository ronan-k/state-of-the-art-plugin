import csv


class RowError(ValueError):
    def __init__(self, message):
        super().__init__(message)


def parse_quantity(raw):
    """Whole number of units. An empty cell means none in stock."""
    text = raw.strip()
    if text == "":
        return 0
    return int(text)


def parse_price(raw):
    return round(float(raw.strip()), 2)


def parse_row(row):
    sku = row["sku"].strip().upper()
    if not sku:
        raise RowError("missing sku")
    return {
        "sku": sku,
        "quantity": parse_quantity(row["quantity"]),
        "price": parse_price(row["price"]),
    }


def load(path):
    """Returns (items by sku, list of error messages)."""
    items = {}
    errors = []
    with open(path, newline="") as handle:
        for row in csv.DictReader(handle):
            try:
                item = parse_row(row)
            except RowError as error:
                errors.append(str(error))
                continue
            items[item["sku"]] = item
    return items, errors
