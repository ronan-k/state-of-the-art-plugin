def queue_email(conn, invoice_id, template, today):
    """Add one email to the outbox. The mailer process sends it later."""
    conn.execute(
        "INSERT INTO outbox (invoice_id, template, queued_on) VALUES (?, ?, ?)",
        (invoice_id, template, today.isoformat()),
    )
    conn.commit()


def last_queued(conn, invoice_id, template):
    """ISO date of the most recent outbox row for this invoice and template, or None."""
    row = conn.execute(
        "SELECT MAX(queued_on) FROM outbox WHERE invoice_id = ? AND template = ?",
        (invoice_id, template),
    ).fetchone()
    return row[0]
