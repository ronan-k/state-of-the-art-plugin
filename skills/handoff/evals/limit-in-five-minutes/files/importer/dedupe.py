"""Lines that appear twice in a bank export."""


def key(entry):
    return (entry["date"], entry["amount"], entry["label"])


def find_duplicates(entries):
    groups = {}
    for entry in entries:
        groups.setdefault(key(entry), []).append(entry)
    return [group for group in groups.values() if len(group) > 1]


def merge_duplicates(entries):
    merged = []
    for entry in entries:
        if merged and key(merged[-1]) == key(entry):
            continue
        merged.append(entry)
    return merged
