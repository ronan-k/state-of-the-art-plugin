"""Accounting firms: the consolidated view as CSV."""
from .consolidated import consolidated_balance


def consolidated_csv(books):
    per_club, total = consolidated_balance(books)
    lines = ["club,balance"]
    lines += [f"{club},{per_club[club]:.2f}" for club in sorted(per_club)]
    lines.append(f"TOTAL,{total:.2f}")
    return "\n".join(lines) + "\n"
