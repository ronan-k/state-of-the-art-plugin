"""Late fee for a returned item. All amounts are in cents."""
from datetime import date

DAILY_RATE_CENTS = 25
MAX_FEE_CENTS = 1000


def days_late(due: date, returned: date) -> int:
    """Whole days between the due date and the return, never negative."""
    return max(0, (returned - due).days)


def late_fee(due: date, returned: date) -> int:
    """25 cents per day late, capped at 10.00."""
    return min(days_late(due, returned) * DAILY_RATE_CENTS, MAX_FEE_CENTS)
