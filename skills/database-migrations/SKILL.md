---
name: database-migrations
description: "Use when changing a relational database schema (PostgreSQL first) in an app that is live or developed by several agents in parallel: adding, renaming or removing columns and tables, adding indexes or constraints, backfilling data, ordering migrations with code deploys, and avoiding numbering collisions between parallel branches. Gives the expand-migrate-contract method, the lock-safe form of each change by PostgreSQL version (checked against 17, 18 and 19), the transaction and timeout rules migration frameworks get wrong, and a linter gate for migrations written by agents. Not for choosing a database vendor or its branching features (use the vendor's skill, for example neon-postgres-branches) nor for on-device databases (see android-offline-first)."
---

Version 0.2 · Updated 2026-12-08 · Status: active · Next review: 2027-03-08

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
Most `ALTER TABLE` forms take an **ACCESS EXCLUSIVE** lock: nothing can read or write the table until the statement commits. On a busy table, even a fast statement can queue all traffic behind it: while it waits for its lock, every later query on the table waits behind it, reads included. Know the server's major version before writing the migration; three rows below depend on it. Prefer:

| Change | Risky form | Safe form |
|---|---|---|
| Add a column with a default | Volatile default (for example `clock_timestamp()`, `random()`), a **stored** generated column, an identity column, or a domain type with constraints: rewrites the whole table | Non-volatile default (a constant, or `now()`): metadata only, no rewrite. Fill computed values with a batched backfill. A **virtual** generated column (PostgreSQL 18+, where it is the default kind) never rewrites |
| Change a column type | `SET DATA TYPE` with a real conversion: rewrites table and indexes | New column + dual write + backfill + swap (expand-contract). Only binary-compatible changes (for example `varchar` to `text`) skip the rewrite |
| Add an index | Plain `CREATE INDEX`: blocks writes for the whole build | `CREATE INDEX CONCURRENTLY`: no write lock, but slower, cannot run inside a transaction, one at a time per table. Not available on a partitioned parent: build it on each partition, then create the parent index |
| Add a foreign key or CHECK | Plain `ADD CONSTRAINT`: scans the table under its lock (a CHECK blocks reads too) | `ADD CONSTRAINT … NOT VALID` (new rows checked at once), then, **in a later transaction**, `VALIDATE CONSTRAINT`, which takes a lighter lock (SHARE UPDATE EXCLUSIVE). A foreign key locks **both** tables, the referenced one included, even with `NOT VALID`: one foreign key per migration |
| Make a column NOT NULL | `SET NOT NULL` on a large table: full scan under ACCESS EXCLUSIVE | **PostgreSQL 18+**: `ADD CONSTRAINT … NOT NULL col NOT VALID`, then `VALIDATE CONSTRAINT` (not `SET NOT NULL`, which would validate under the exclusive lock). **12 to 17** (where `NOT VALID` on NOT NULL is a syntax error): `ADD CONSTRAINT … CHECK (col IS NOT NULL) NOT VALID` → `VALIDATE` → `SET NOT NULL` (the valid CHECK lets it skip the scan) → drop the CHECK |
| Add a unique constraint | Plain `ADD CONSTRAINT … UNIQUE` | `CREATE UNIQUE INDEX CONCURRENTLY`, then `ADD CONSTRAINT … USING INDEX` (the index can't be partial or on an expression) |
| Reclaim space or reorder a table | `VACUUM FULL`, `CLUSTER`: exclusive lock for the whole rewrite | PostgreSQL 19: `REPACK (CONCURRENTLY)`, which needs a primary key or replica-identity index and disk for a full copy. Before 19, an extension such as pg_repack |
| Add an enum value | Adding it after code that writes it is deployed, or expecting to remove it later | Deploy code that can **read** the new value first, then `ALTER TYPE … ADD VALUE` in its own migration (the value is unusable inside the transaction that adds it). Values can't be removed or reordered |
| Drop a column | Dropping while code still reads it | Contract phase only. The drop is quick (the column is only hidden; space comes back on a later rewrite) |

Also:
- A failed `CREATE INDEX CONCURRENTLY` leaves an **INVALID** index that still slows writes: drop it and retry (or `REINDEX INDEX CONCURRENTLY`). A failed unique build may keep enforcing uniqueness.
- Set a short `lock_timeout` (a few seconds at most) **in the migration session**, not globally, so a migration fails fast instead of queuing all traffic behind a long transaction, and **retry with backoff**. Don't let a short `statement_timeout` kill a long `VALIDATE` or concurrent index build: raise it for those statements only.
- Rewrites can temporarily need **double the disk space** of the table.
- Several changes that each rewrite the same table can share one `ALTER TABLE` so it is rewritten once. Never group a quick change with a slow one: the statement holds the strictest lock for its whole duration.
- Backfill large tables in small batches with commits in between, never one giant `UPDATE`.

## Transactions: what migration frameworks get wrong
Most frameworks wrap each migration, or the whole pending batch, in one transaction. That breaks the safe forms above:
- `CREATE INDEX CONCURRENTLY` (and `REINDEX CONCURRENTLY`, `REPACK (CONCURRENTLY)`) refuse to run in a transaction. Turn the wrapper off for that migration with the framework's own switch (Rails `disable_ddl_transaction!`, Django `atomic = False`, Alembic `autocommit_block()`, Atlas `txmode none`), and put nothing else in it.
- `NOT VALID` then `VALIDATE` in the same transaction keeps the strong lock for the whole validation: two migrations.
- One risky statement per migration, so a retry after a lock timeout repeats only that statement.

## Parallel branches and coding agents
- **Numbering collisions**: sequential numbers (`0036-…`) collide when several branches each add "the next" migration. Prefer timestamp prefixes, or reserve numbers in one shared place before starting, and make CI fail if two migrations share a number or if the order on the main branch differs from the order applied in production.
- **One migration, one purpose**: never edit a migration that has run anywhere shared; add a new one.
- Each migration has a test that applies it to the previous schema with realistic rows, and checks old code paths still work during expand.
- Tell the agent the phase explicitly ("this PR is expand only; no drop, no rename") and the PostgreSQL major version.
- **Let a linter read every migration in CI** instead of relying on review: an agent writes the short, risky form by default. Squawk (static, PostgreSQL-specific, with a GitHub Action) or strong_migrations (Rails) flag a non-concurrent index, a concurrent index inside a transaction, a constraint without `NOT VALID`, a type change, a rename and a drop. The linter sees statements, not traffic: a clean lint says nothing about long-running transactions or load, so the `lock_timeout` rule still applies.

## Success criterion
Every schema change in the release notes names its phase; the migration linter passes in CI; every DDL statement runs under a `lock_timeout`, and no statement that scans or rewrites a large table runs under an ACCESS EXCLUSIVE lock; the previous app version keeps working against the new schema; no two migrations share a number on the main branch.

## Out of scope
- Vendor features (database branches, point-in-time restore, autoscaling): use the vendor's skill, for example `neon-postgres` or `neon-postgres-branches`.
- On-device database and sync for mobile apps: see `android-offline-first`.
- Access control and injection: see `web-app-security`.
- Isolating one database per agent and merge order between agents: see `parallel-agents`.

## Found a mistake?

If something in this skill proves wrong, outdated or unclear in use, say so to the user and offer to prepare the fix as a pull request to https://github.com/ronan-k/state-of-the-art-plugin (how: `CONTRIBUTING.md` there). Send nothing without their yes, and nothing private from their project.
