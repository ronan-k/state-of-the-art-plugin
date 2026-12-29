"""Invoice totals. Rounding rules live here and nowhere else."""
import decimal
from decimal import Decimal

CENT = Decimal("0.01")


def line_total(quantity, unit_price):
    return (Decimal(quantity) * Decimal(unit_price)).quantize(CENT, rounding=decimal.ROUND_HALF_EVEN)


def invoice_total(lines):
    """Sum of the lines, each rounded to the cent first."""
    return sum((line_total(q, p) for q, p in lines), Decimal("0.00"))
