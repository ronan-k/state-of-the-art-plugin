"""One order -> one export row."""

from exporter.fields import FIELDS


def order_to_row(order):
    row = {
        "order_id": order["id"],
        "customer": order["customer"]["name"],
        "order_date": order["placed_at"].strftime("%Y-%m-%d"),
        "amount": order["total"],
    }
    return [row[name] for name in FIELDS]
