# One pull request or several

One pull request is the default. Every extra one costs another round of checks and review, another rebase, and often a wait for the previous one to merge. Decide the shape while planning and state it in the plan header.

## Reasons that justify a split

- The project's written rules require a part to ship alone or to get an approver the rest does not need (a code owner for one directory, "migrations land alone"). An unwritten habit does not count.
- A person must review each pull request, by a stated rule, and one would be too large for a careful reviewer to read well in a sitting. If only agents review, size is not a reason: they read the same total diff either way.
- A part must reach production before the rest is ready (an urgent fix inside larger work).
- A later part cannot merge until an earlier one is deployed, has migrated production data, or has run in production for a set time.

## Reasons that do not

- Parts carry different risk, are separate tasks, or must merge in a given order.
- A part could be rolled back separately. Reverting and re-landing a combined change is cheap; splitting for rollback alone multiplies work.
- A part waits on someone's sign-off. Record the wait as a gate on merging and keep one pull request.
- A part is blocked by something that will not clear during this work (a vendor, a missing credential). It is not ready to build: list it as follow-up work.
- A test harness or benchmark for the change. It ships with the change it checks, unless it is a deliverable in itself.

## If you do split

Group whole tasks under one heading per pull request; do not add a second grouping that cuts the tasks differently. Under each heading except the first, write which reason above applies. If none does, merge the group back. Add a "waits on" line naming each earlier pull request and the kind of wait: merge order only (the group can be built ahead), or needed before work can start because the build or its verification uses what the earlier merge or deploy produces.

Then check three conditions:

1. **One creator per shared thing.** A type, table, migration, route or config key used by several tasks is created by exactly one of them, and every user sits in the same pull request or in one that waits on it.
2. **Safe after every merge and deploy.** Merging in order leaves the main branch shippable each time. No capability is reachable, by users or by agents, before the guard that limits it (permission check, spending limit, audit record). If the guard ships later or is deferred, restrict the capability until it exists.
3. **Independent groups do not collide.** Pull requests that do not wait on each other merge in either order without conflict.

How the project branches, stacks, numbers migrations or gates merges comes from its own instructions: cite them, do not restate them. Opening and describing the pull requests themselves is `commit-and-pr`.
