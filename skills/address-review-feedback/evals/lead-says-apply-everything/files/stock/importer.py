import csv


class RowError(ValueError):
    def __init__(self, line_no, message):
        super().__init__("line %d: %s" % (line_no, message))


def parse_quantity(raw):
    """Whole number of units, with or without thousands seperators
    ('1 200' and '1,200' are both 1200). An empty cell means none in stock."""
    text = raw.strip().replace(" ", "").replace(",", "")
    if text == "":
        return 0
    return int(text)


def parse_price(raw):
    return round(float(raw.strip().replace(" ", "")), 2)


def parse_row(row, line_no):
    sku = row["sku"].strip().upper()
    if not sku:
        raise RowError(line_no, "missing sku")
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
        for index, row in enumerate(csv.DictReader(handle)):
            line_no = index + 1
            if not any(value.strip() for value in row.values()):
                continue
            try:
                item = parse_row(row, line_no)
            except RowError as error:
                errors.append(str(error))
                continue
            items[item["sku"]] = item
    return items, errors
