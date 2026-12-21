import json
import sys

from shop.catalog import load_catalog
from shop.pricing import price_order
from shop.summary import format_summary


def main(orders_path, catalog_path="data/catalog.json"):
    catalog = load_catalog(catalog_path)
    with open(orders_path) as handle:
        orders = json.load(handle)
    priced = [price_order(order, catalog) for order in orders]
    print(format_summary(priced))


if __name__ == "__main__":
    main(*sys.argv[1:])
