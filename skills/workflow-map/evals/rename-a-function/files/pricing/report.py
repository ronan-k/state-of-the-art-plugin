from .core import calc, calc_tax


def summary(lines):
    total = calc(lines)
    return f"total {total}, tax {calc_tax(total)}"
