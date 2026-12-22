"""Accounting firms: one balance over all the clubs of a firm."""
from decimal import Decimal

from ledger.entries import balance


def consolidated_balance(books):
    """`books` maps club name -> entries. Returns (balance per club, total)."""
    per_club = {club: balance(entries) for club, entries in books.items()}
    return per_club, sum(per_club.values(), Decimal("0"))
