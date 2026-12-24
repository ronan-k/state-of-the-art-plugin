# What each lens hunts beyond the obvious

Read the section for each lens the diff calls for. Every item is a pattern that passes a casual read and passes the tests. The "leave alone" lines matter as much: they are where reviews generate noise.

## Correctness

- **A sentinel that gained a second meaning.** The diff adds a path that returns an existing null, empty list or fallback value for a new state. Check what each consumer shows, counts or does with it. "Does not crash" is not enough if the screen now says "no results" when the query failed.
- **Every writer of a lifecycle state.** When the diff adds a status value, a claim stamp, a processed-at time, or changes a condition on such a write, the broken transition is often in code the diff does not touch. Find every place that writes that state (workers, triggers, SQL functions included). For each, note what it read, what its write actually checks, and what it leaves. Then test three cases: the same event twice, a slow writer acting after a newer one, another writer changing state between read and write. The usual gap is a write that checks less than the decision relied on. Every exit after taking a claim must finish the work or release it.
- **Interleavings count as evidence only when named.** State the two paths that run independently, show nothing serialises them (lock, transaction, unique constraint), and give the order of steps that yields the wrong state. Without that it is speculation.
- **Deleted files still reached.** Imports are not the only readers: asset paths and plugin names in strings, routes derived from file names, registrations the file made when loaded. A deleted test raises a different question: does the code it covered still ship?
- **Scripts, CI and setup code.** Environment and path inherited by child processes, quoting in generated scripts, a local and a cloud path that drifted apart, a documented list that no longer matches what the script runs.
- **Cleanup symmetry.** For each exit path of setup code (early returns and "already loaded" guards included), list what was changed before returning and check a matching teardown exists.
- Leave alone: naming, defensive checks for values that cannot be null on this path, speed.

## Tests

- Tests that still pass when the code is broken: expected value computed by the helper under test, a mock that supplies the very result the code should produce, a negative case rejected by a different guard than the one named, "does not throw" as the only assertion.
- A test that compares a file to a hard-coded copy without checking the executable source of truth: if the source changes and the copy does not, does it fail?
- An export, flag or hook added to production code only so a test can reach an internal that the real entry point could exercise. Control of time or randomness is a legitimate exception.
- A new test that repeats a contract another test already owns, with no distinct risk covered.
- Dependence on real time, network, shared mutable state or test order: name the specific dependency.
- Behaviour changed with no test change at all, and error paths with only the happy path covered.
- If you mutate code to see whether tests notice, do it in an isolated copy that you have confirmed matches the reviewed commit, never in a checkout other readers share.
- Leave alone: coverage percentages, trivial accessors, test style, untested code the diff did not touch.

## Security

The rules themselves live in `web-app-security`; here the job is to trace one attack path through this diff, from where untrusted data enters to the dangerous sink.

- A gated or unreleased feature made reachable: a default flipped, a guard dropped on one path while sibling paths keep it, a route registered outside the gated block.
- A protection switched off by the diff on a production path (permissive cross-origin with credentials, debug mode, middleware removed). A protection that was never there is architecture advice, not a finding.
- The threshold is lower here than elsewhere: a plausible but unconfirmed critical issue stays in the report as an open gate.
- Leave alone: a second layer on code already protected, generic hardening advice with no exploitable path in the diff, insecure transport in dev config.

## Data

Design guidance belongs to `database-migrations`. In review, think in the deploy window: old code on new schema, new code on old data, a failure halfway.

- A schema dump in the diff containing columns or a version bump that no migration in this change explains (drift from another branch). Compare against the review base, never an assumed main branch.
- Hand-written id or enum mappings: verify each branch individually; a swapped pair passes fixtures.
- Rename or drop before every reader has stopped using the old shape; search serializers, jobs, admin screens and one-off tasks for stale names.
- New non-null column with no default or backfill; type changes that truncate; a transition that needs both old and new columns written so a rollback does not see empty values.
- Risky transform with no read-only query that would prove it worked after deploy, and no credible way back.
- Leave alone: nullable additions, new tables, test fixtures.

## Performance

The threshold is higher: a miss is cheap to measure and fix later, a false alarm causes premature optimisation. Count the loop against realistic data size before calling a query-in-loop a problem. Leave alone cold paths (startup, admin tools, one-off scripts), "you should cache this" without evidence of cost, and scale far beyond what is expected soon.

## Contracts and reliability

- Any observable behaviour gets depended on, documented or not: a count that stops including deleted items, a changed default, a different sort order. Additive changes are safe; removed, renamed or narrowed ones need a version or a migration path.
- A new endpoint whose error shape differs from its neighbours.
- Reliability gaps are findings only when the failure costs something where this code actually runs: a wedged service, a caller acting on a wrong result, half-done work a rerun does not repair. Look for external calls with no timeout, retries with no limit or backoff, errors logged then ignored, and resources released on the success path only.

## Structure (large or structural diffs only)

- Complexity moved across more files without fewer concepts to hold; a simpler framing that would delete whole branches or flags.
- Surface nobody asked for (new flag, parameter, export, endpoint) when the stated intent rules it out; a dependency added for a few lines the standard library or an existing helper covers.
- A comment or sibling helper left claiming "same behaviour" after one side changed.
- Every structural finding names what to delete, split or move. Philosophy with no concrete fix, and extension points for variants that do not exist yet, are not findings.

## Never findings, under any lens

Style a linter or formatter enforces. Code that carries an explicit suppression for the rule you were about to cite. Restating what the code already does. "Might break under load" or "could be hard to test later" with no present evidence. "This file is long" with no written project rule behind it. Rejected ideas must not be recycled into a "risks" or "missing tests" list to keep them alive.
