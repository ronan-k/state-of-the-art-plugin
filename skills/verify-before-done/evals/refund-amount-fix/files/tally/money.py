"""Money helpers. Amounts are integer cents everywhere in this project."""


def format_amount(cents):
    """Return the amount as text with two decimals, for example 1250 -> '12.50'."""
    return f"{cents // 100}.{cents % 100:02d}"
