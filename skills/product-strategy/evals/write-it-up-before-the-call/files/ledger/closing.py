"""Year-end closing: what the outgoing treasurer still has to do."""


def closing_checklist(entries, year):
    todo = []
    for e in entries:
        if not e.day.startswith(str(year)):
            continue
        if not e.receipt:
            todo.append(f"{e.day} {e.label}: receipt missing")
        if e.label.strip().lower() in ("misc", "divers") and not e.note:
            todo.append(f"{e.day} {e.label}: say what it was for")
    return todo
