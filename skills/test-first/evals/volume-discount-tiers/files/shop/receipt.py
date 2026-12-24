"""Text lines for the paper receipt."""


def format_line(name, qty, total_cents, width=32):
    """One receipt line: '<qty> x <name>' on the left, the amount on the right."""
    left = f"{qty} x {name}"
    right = f"{total_cents // 100}.{total_cents % 100:02d}"
    return left.ljust(width - len(right)) + right
