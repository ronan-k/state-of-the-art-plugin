"""Monthly sales report: orders grouped by customer, with totals."""
import csv
import sys


def load_orders(path):
    with open(path, newline="") as handle:
        return [
            {"customer": row["customer"], "amount_cents": int(row["amount_cents"])}
            for row in csv.DictReader(handle)
        ]


def build_report(orders):
    """Per-customer order count and total, sorted by name, plus a grand total."""
    customers = {}
    for order in orders:
        entry = customers.setdefault(order["customer"], {"orders": 0, "total_cents": 0})
        entry["orders"] += 1
        entry["total_cents"] += order["amount_cents"]
    rows = [{"customer": name, **customers[name]} for name in sorted(customers)]
    return {"rows": rows, "grand_total_cents": sum(r["total_cents"] for r in rows)}


def money(cents):
    return f"{cents // 100}.{cents % 100:02d}"


def render_text(report):
    lines = [f"{'Customer':<24}{'Orders':>8}{'Total':>12}"]
    for row in report["rows"]:
        lines.append(f"{row['customer']:<24}{row['orders']:>8}{money(row['total_cents']):>12}")
    lines.append(f"{'TOTAL':<24}{'':>8}{money(report['grand_total_cents']):>12}")
    return "\n".join(lines)


def main(argv):
    if len(argv) != 2:
        print("usage: report.py ORDERS_CSV", file=sys.stderr)
        return 2
    print(render_text(build_report(load_orders(argv[1]))))
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
