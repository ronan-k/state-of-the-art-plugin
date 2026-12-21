# ledger

Small invoicing back office. Python 3.9, standard library only, SQLite.

## Run the tests

    python3 -m unittest

## Conventions

- Money is an integer number of cents. No floats in stored values.
- Dates are ISO strings (`YYYY-MM-DD`) in the database and `datetime.date` in code.
- Schema changes are numbered SQL files in `migrations/` (`001_init.sql`, `002_...sql`).
  `ledger.db.migrate` applies the ones not yet recorded in `schema_migrations`, in name order.
  A file that has been applied in production is never edited; write a new one.
- Nightly jobs are modules run as `python3 -m ledger.<job> --today YYYY-MM-DD`.
  The production database is `/var/lib/ledger/ledger.db` (about 40,000 invoices).
- Emails are never sent directly: jobs add a row to `outbox` and a separate mailer drains it.
