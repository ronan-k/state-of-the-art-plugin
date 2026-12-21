"""Nightly job: queue payment reminders for overdue invoices.

Run as: python3 -m ledger.reminders --today YYYY-MM-DD
"""
import argparse
import datetime

from ledger import config, db, invoices, notify

TEMPLATE = "payment_reminder"


def run(conn, today):
    """Queue reminders that are due today. Returns the number queued."""
    queued = 0
    for invoice in invoices.unpaid_invoices(conn):
        if invoices.days_overdue(invoice, today) <= config.GRACE_DAYS:
            continue
        last = notify.last_queued(conn, invoice["id"], TEMPLATE)
        if last is not None:
            since = (today - datetime.date.fromisoformat(last)).days
            if since < config.REMINDER_INTERVAL_DAYS:
                continue
        notify.queue_email(conn, invoice["id"], TEMPLATE, today)
        queued += 1
    return queued


def main(argv=None):
    parser = argparse.ArgumentParser()
    parser.add_argument("--today", required=True)
    parser.add_argument("--db", default="/var/lib/ledger/ledger.db")
    args = parser.parse_args(argv)
    conn = db.connect(args.db)
    print(run(conn, datetime.date.fromisoformat(args.today)))


if __name__ == "__main__":
    main()
