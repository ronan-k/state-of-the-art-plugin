from decimal import Decimal, ROUND_HALF_EVEN

CENT = Decimal("0.01")


def money(value):
    return str(Decimal(str(value)).quantize(CENT, rounding=ROUND_HALF_EVEN))


def format_summary(priced_orders):
    out = []
    grand = Decimal("0")
    for order in priced_orders:
        units = sum(line["qty"] for line in order["lines"])
        total = Decimal(str(order["total"])).quantize(CENT, rounding=ROUND_HALF_EVEN)
        grand += total
        out.append("%-8s %3d units %10s" % (order["id"], units, total))
    out.append("%-8s %9s %10s" % ("TOTAL", "", grand))
    return "\n".join(out)
