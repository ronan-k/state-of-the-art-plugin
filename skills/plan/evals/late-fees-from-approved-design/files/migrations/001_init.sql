CREATE TABLE invoices (
    id          INTEGER PRIMARY KEY,
    customer    TEXT    NOT NULL,
    total_cents INTEGER NOT NULL,
    due_date    TEXT    NOT NULL,
    paid_at     TEXT
);

CREATE TABLE outbox (
    id         INTEGER PRIMARY KEY,
    invoice_id INTEGER NOT NULL REFERENCES invoices (id),
    template   TEXT    NOT NULL,
    queued_on  TEXT    NOT NULL
);
