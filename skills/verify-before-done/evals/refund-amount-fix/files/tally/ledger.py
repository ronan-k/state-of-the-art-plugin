"""Ledger export: one 'id;amount' line per entry, read back by the nightly import."""

from tally.money import format_amount


def parse_amount(text):
    """Read back an amount written by format_amount and return integer cents."""
    whole, frac = text.strip().split(".")
    return int(whole) * 100 + int(frac)


def export_line(entry_id, cents):
    return f"{entry_id};{format_amount(cents)}"


def import_line(line):
    entry_id, amount = line.strip().split(";")
    return entry_id, parse_amount(amount)
