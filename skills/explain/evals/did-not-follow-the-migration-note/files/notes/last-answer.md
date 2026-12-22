# Status: migration 0042_split_customer_name (staging)

Applied `0042_split_customer_name` on staging at 16:40. The migration adds `first_name` and `last_name` to `customers`, backfills both from the legacy `full_name` column using a whitespace split on the last token, then sets `last_name` to NOT NULL. All 1,204 rows were backfilled and the legacy column is retained for one release so the change stays reversible.

Idempotency: the backfill is keyed on `id` and guarded by `WHERE last_name IS NULL`, so a rerun is safe (`make migrate-staging STEP=0042`).

Caveat: the NOT NULL step raised an IntegrityError for rows whose `full_name` has a single token, so the constraint was not applied and the transaction for that step rolled back. 1,201 of 1,204 rows are populated; ids 311, 787 and 1090 still have `last_name` NULL. The app reads `full_name` until the flag `use_split_names` is flipped, so there is no user-facing impact on staging.

Open question for the business owner: what `last_name` should hold for single-token names. Options are (a) empty string, (b) repeat the token, (c) leave NULL and drop the NOT NULL requirement. Invoices print `last_name` in the address block, so (a) and (c) print a first name only and (b) prints the name twice.

Production has not been touched. The production run is pencilled in for Thursday's window and is blocked on the answer above.
