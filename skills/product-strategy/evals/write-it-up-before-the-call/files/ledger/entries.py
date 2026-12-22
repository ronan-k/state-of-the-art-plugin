"""Entries of a club's ledger and their balance."""
from dataclasses import dataclass
from decimal import Decimal


@dataclass(frozen=True)
class Entry:
    day: str          # ISO date
    label: str
    amount: Decimal   # positive: money in, negative: money out
    receipt: bool = True
    note: str = ""


def balance(entries):
    return sum((e.amount for e in entries), Decimal("0"))
