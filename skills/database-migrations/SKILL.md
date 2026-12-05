---
name: database-migrations
description: Use when changing a relational database schema (PostgreSQL first) in an app that is live or developed by several agents in parallel: adding, renaming or removing columns and tables, adding indexes or constraints, backfilling data, ordering migrations with code deploys, and avoiding numbering collisions between parallel branches. Gives the expand-migrate-contract method and the lock-safe forms of each change. Not for choosing a database vendor or its branching features (use the vendor's skill, for example neon-postgres-branches) nor for on-device databases (see android-offline-first).
---

Version 0.1 · Updated 2026-12-05 · Status: active · Next review: 2027-03-05

# Database migrations without downtime or broken deploys

## Core rule: every change ships in three phases (expand, migrate, contract)
A breaking schema change is never done in one step. Split it so that **old code and new code both work against the database at every moment**:
1. **Expand**: add the new shape next to the old one (new column, new table, new index). Nothing is removed. Old code keeps working.
2. **Migrate**: deploy code that writes both shapes (or the new one with a fallback), backfill existing rows in batches, then switch reads to the new shape. This is the longest phase; it can span several releases.
3. **Contract**: once no running code (web, workers, mobile clients still in the field) uses the old shape, remove it in a separate migration.

Example, renaming a column: add the new column → write to both → backfill → read from the new one → stop writing the old one → drop it. Never `RENAME COLUMN` on a table that live code reads.

## Deploy order
- **Expand migrations run before the code that needs them.** Contract migrations run **after** the last code that used the old shape is gone everywhere, including old mobile app versions still syncing.
- If a migration and a deploy must happen together, the migration is not backward compatible: split it.
- Every migration is tested on a copy of production-like data before release (a database branch or a restored snapshot).

## PostgreSQL: lock-safe form of each change
Most `ALTER TABLE` forms take an **ACCESS EXCLUSIVE** lock: nothing can read or write the table until the statement commits. On a busy table, even a fast statement can queue all traffic behind it. Prefer:

| Change | Risky form | Safe form |
|---|---|---|
| Add a column with a default | Volatile default (for example `clock_timestamp()`), stored generated or identity column: rewrites the whole table | Constant (non-volatile) default: metadata only, no rewrite. Fill computed values with a batched backfill |
| Change a column type | `SET DATA TYPE` with a real conversion: rewrites table and indexes | New column + dual write + backfill + swap (expand-contract) |
| Add an index | Plain `CREATE INDEX`: blocks writes for the whole build | `CREATE INDEX CONCURRENTLY`: no write lock, but slower, cannot run inside a transaction, one at a time per table |
| Add a foreign key, CHECK or NOT NULL | Plain `ADD CONSTRAINT`: scans the table while blocking writes | `ADD CONSTRAINT … NOT VALID` (new rows checked at once), then `VALIDATE CONSTRAINT` later, which takes a lighter lock (SHARE UPDATE EXCLUSIVE) |
| Add a unique constraint | Plain `ADD CONSTRAINT … UNIQUE` | `CREATE UNIQUE INDEX CONCURRENTLY`, then `ADD CONSTRAINT … USING INDEX` |
| Drop a column | Dropping while code still reads it | Contract phase only. The drop is quick (the column is only hidden; space comes back on a later rewrite) |

Also:
- A failed `CREATE INDEX CONCURRENTLY` leaves an **INVALID** index that still slows writes: drop it and retry (or `REINDEX INDEX CONCURRENTLY`). A failed unique build may keep enforcing uniqueness.
- Set a short `lock_timeout` in migration sessions so a migration fails fast instead of queuing all traffic behind a long transaction; retry it.
- Rewrites can temporarily need **double the disk space** of the table.
- Group several changes to the same table in one `ALTER TABLE` to scan or rewrite it once.
- Backfill large tables in small batches with commits in between, never one giant `UPDATE`.

## Parallel branches and coding agents
- **Numbering collisions**: sequential numbers (`0036-…`) collide when several branches each add "the next" migration. Prefer timestamp prefixes, or reserve numbers in one shared place before starting, and make CI fail if two migrations share a number or if the order on the main branch differs from the order applied in production.
- **One migration, one purpose**: never edit a migration that has run anywhere shared; add a new one.
- Each migration has a test that applies it to the previous schema with realistic rows, and checks old code paths still work during expand.
- Tell the agent the phase explicitly ("this PR is expand only; no drop, no rename") and check the diff for `DROP`, `RENAME`, `SET DATA TYPE` and non-concurrent `CREATE INDEX` before merging.

## Success criterion
Every schema change in the release notes names its phase; no migration takes an ACCESS EXCLUSIVE lock on a large table for longer than the lock timeout; the previous app version keeps working against the new schema; no two migrations share a number on the main branch.

## Out of scope
- Vendor features (database branches, point-in-time restore, autoscaling): use the vendor's skill, for example `neon-postgres` or `neon-postgres-branches`.
- On-device database and sync for mobile apps: see `android-offline-first`.
- Access control and injection: see `web-app-security`.

