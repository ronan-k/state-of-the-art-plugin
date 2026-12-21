# tenants

Accounts, members, invites and billing limits for the hosted app.
Each customer is one account; users belong to exactly one account.

Run the tests with `node --test`.

## Layout

- `src/` request handling, account logic and access rules
- `jobs/` background listeners started by the worker process
- `test/` unit tests
