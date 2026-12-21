import datetime


def create_invoice(conn, customer, total_cents, due_date):
    cur = conn.execute(
        "INSERT INTO invoices (customer, total_cents, due_date) VALUES (?, ?, ?)",
        (customer, total_cents, due_date.isoformat()),
    )
    conn.commit()
    return cur.lastrowid


def mark_paid(conn, invoice_id, paid_on):
    conn.execute("UPDATE invoices SET paid_at = ? WHERE id = ?", (paid_on.isoformat(), invoice_id))
    conn.commit()


def unpaid_invoices(conn):
    """All invoices with no payment recorded, oldest due date first."""
    return conn.execute(
        "SELECT id, customer, total_cents, due_date FROM invoices "
        "WHERE paid_at IS NULL ORDER BY due_date, id"
    ).fetchall()


def days_overdue(invoice, today):
    """Whole days since the due date; 0 or negative when not yet due."""
    return (today - datetime.date.fromisoformat(invoice["due_date"])).days
