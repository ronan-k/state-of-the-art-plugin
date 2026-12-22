"""The note the incoming treasurer reads first."""
from .entries import balance


def handover_note(entries, year):
    rows = [e for e in entries if e.day.startswith(str(year))]
    lines = [f"Year {year}: {len(rows)} entries, balance {balance(rows):.2f}"]
    for e in rows:
        if e.note:
            lines.append(f"- {e.day} {e.label}: {e.note}")
    return "\n".join(lines)
