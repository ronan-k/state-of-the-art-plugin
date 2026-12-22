def rows_to_csv(rows, since=None):
    lines = ["date;label;amount"]
    for row in rows:
        if since is not None and row["date"] < since:
            continue
        lines.append(";".join([row["date"], row["label"], row["amount"].replace(".", ",")]))
    return "\n".join(lines) + "\n"
