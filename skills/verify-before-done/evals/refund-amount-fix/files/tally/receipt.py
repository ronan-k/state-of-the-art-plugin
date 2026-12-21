"""Receipt lines for the printer."""

from tally.money import format_amount

WIDTH = 32


def receipt_line(label, cents):
    amount = format_amount(cents)
    return label.ljust(WIDTH - len(amount)) + amount


def render_receipt(items):
    """items is a list of (label, cents); refunds are negative."""
    lines = [receipt_line(label, cents) for label, cents in items]
    lines.append("-" * WIDTH)
    lines.append(receipt_line("TOTAL", sum(cents for _, cents in items)))
    return "\n".join(lines)
