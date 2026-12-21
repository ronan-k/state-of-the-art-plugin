import json
import sys

from shop.catalog import load_catalog
from shop.quotes import quote
from shop.summary import money


def main(requests_path, catalog_path="data/catalog.json"):
    catalog = load_catalog(catalog_path)
    with open(requests_path) as handle:
        requests = json.load(handle)
    for request in requests:
        result = quote(catalog, request["sku"], request["qty"])
        print(
            "%-10s %-7s x%-3d unit %7s total %9s"
            % (request["customer"], result["sku"], result["qty"],
               money(result["unit_price"]), money(result["total"]))
        )


if __name__ == "__main__":
    main(*sys.argv[1:])
