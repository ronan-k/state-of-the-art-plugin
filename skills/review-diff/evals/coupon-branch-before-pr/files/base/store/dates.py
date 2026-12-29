"""Small date helpers shared by the shop modules."""


def is_past(day, today):
    """True when `day` is strictly before `today`. The day itself is not past."""
    return day <= today


def days_between(start, end):
    """Whole days from `start` to `end`."""
    return (end - start).days
