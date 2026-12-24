def render(pages):
    lines = ["%-12s %8s %9s  %-10s  %-10s" % ("page", "views", "visitors", "first", "last")]
    for name in sorted(pages):
        page = pages[name]
        lines.append(
            "%-12s %8d %9d  %-10s  %-10s"
            % (name, page["views"], len(page["visitors"]), page["first"], page["last"])
        )
    newest = max(pages, key=lambda name: pages[name]["last"])
    lines.append("newest visitor on %s: %s" % (newest, pages[newest]["visitors"][-1]))
    return "\n".join(lines)
