"""The late-fee line printed on a return receipt."""
from datetime import date

from library.fees import days_late, late_fee


def fee_line(due: date, returned: date) -> str:
    days = days_late(due, returned)
    if days == 0:
        return "Returned on time. Thank you!"
    cents = late_fee(due, returned)
    unit = "day" if days == 1 else "days"
    return f"Late fee ({days} {unit} late): {cents // 100}.{cents % 100:02d}"
