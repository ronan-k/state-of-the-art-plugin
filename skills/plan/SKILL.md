---
name: plan
description: "Use when work is agreed (a brief, a design, a ticket, a clear request) and has several steps, before touching code, or when asked to plan, break down, sequence or deepen an existing plan, in software or outside it. Produces a plan sized to the work (a few lines in chat up to a durable plan file) that records the decisions an implementer cannot make alone: files, interfaces, exact values, the test that proves each task, order, risks and how to check the whole. Not for discovering what to build (brainstorm), executing the plan (execute-plan), reviewing the plan document (challenge-audit) nor coordinating several agents at once (parallel-agents)."
---

Version 0.3 · Updated 2026-12-21 · Status: active · Next review: 2027-03-21

# Plan: write down the decisions, not the code

The brainstorm says **what**; the plan says **how**; execution does it. A plan is the set of decisions the implementer cannot make alone. A plan longer than the code it describes has written the code. A plan full of "handle edge cases" has decided nothing. Aim between.

Research, decide and write. Do not implement while planning: changing code to see what happens is execution. A direct request for a plan always gets one; the smallest valid plan is a few sentences in chat.

## 1. Pick the output size first

- **Direct**: one pass, nothing the person would weigh. State the change in a few sentences, offer to do it.
- **Chat brief**: bounded, at most one decision to weigh, no risky surface. Deliver in chat.
- **Durable file**: everything else, and always when the work touches a risky surface (authentication, payments, migrations, user data, or a contract other systems read: public API, CLI flags, environment variables, shared types, CI and deploy config), runs unattended, continues an existing plan, or the person asked for a plan file.

When unsure, take the heavier size. If a read turns up a real decision or a risk, step up before writing.

The form the person asked for bounds what they must read, not what the implementer needs. Asked for "a handful of bullets", give those bullets first: the decisions, and anything that contradicts their premise. Put the implementer's detail below them or in a linked file. A finding is a reason to reorder, not to triple the length of what they have to read.

Two special cases. An existing plan is updated in place, touching only the sections the request concerns; "deepen" means a whole-plan strengthening pass (`references/deepening.md`), while "tighten the risk section" is an ordinary edit. Work outside software (a trip, a curriculum, an event, an analysis) uses none of the task template below: see `references/non-software.md`.

## 2. Ground it

- Find and keep the upstream source (design, ticket, earlier decisions). The plan argues from it; it travels with the plan.
- Sort what the conversation already decided. A choice the person made with the trade-off in view is settled: never re-ask it, record it with what it was chosen over. A bare instruction nobody examined gets one challenge, backed by evidence, then stands. Something only you proposed is an assumption, never a decision. Details and what to do when research contradicts a settled choice: `references/scope-checkpoint.md`.
- State the objective as an outcome someone outside the changed component could check, and that would still be the goal under a different implementation. "Move X into Y" is a means; find the outcome it serves or ask.
- For a durable plan with no upstream document, show your reading of the problem, the scope and the few forks you would call differently from another reasonable planner, and get a yes **before** spending research on it (`references/scope-checkpoint.md`).
- Read the code the work will touch, the project's conventions and its existing tests. Follow established patterns; do not restructure on a whim. Check every claim the plan makes about existing code against the repository; a prerequisite you could not confirm is a blocker, not a sentence.
- A pattern search shows what code looks like, not how the system behaves. When a decision rests on existing behaviour, trace it first (`explain`).
- Look outside the repository when the surface is risky, when the code holds fewer than about three direct examples of the pattern, or when the only examples are from a neighbouring domain. Before recommending any external API or service, check it is not deprecated. A finding that changes no decision stays out of the plan; research that was asked for and could not run is recorded as a gap.
- When the person names a tool, file or link, use that one. If it fails, say so instead of substituting.
- Ask one question at a time, only for decisions the evidence cannot settle. Word confirmations so that "yes" accepts your recommendation. If the person cannot evaluate the options, offer them with the trade-off that matters and a default, and record the default as an assumption.
- If the source covers several independent subsystems, propose one plan per subsystem, each shipping something testable on its own.

## 3. Structure

**Header**: objective in one sentence (the outcome); means in two or three (the approach); stack; link to the source; the conditions under which the executor must stop and ask.

**Global constraints**: project-wide requirements with exact values copied from the source (versions, limits, naming and copy rules, platforms). Every task implicitly includes them.

**Decisions**: each technical choice with the reason that decided it and the alternative it beat. State each rule (a threshold, a protocol, a contract) in full in one place and cite it elsewhere; copies drift apart.

**File map**: which files are created or changed and what each one is responsible for. Small, focused files with one job each; files that change together live together.

**Tasks**: a task is the smallest unit that carries its own test cycle and could be rejected on its own by a reviewer. Fold setup, config and docs into the task that needs them. Give each task an identifier that never changes: after a split or reorder, new tasks take the next unused number and gaps stay. Each task lists:
- files (create / modify / test), located by path plus the symbol or pattern to change; line numbers go stale after the first edit
- interfaces it consumes and produces, with exact names and types, because an implementer sees only their own task
- test scenarios, each naming input, action and expected result: the normal path, the boundary inputs this code really receives, the failure handling it builds, and one integration scenario wherever mocks alone would prove nothing. A task with no behaviour change says "no test, because ..." instead of leaving the field empty. Say in a line what the chosen test level catches and what it misses
- steps, each one action with a checkable result: write the failing test (name and assertions with the source's exact values), run it and see it fail, implement (exact signature, file, pinned values; a body only for an algorithm the tests do not determine), run and see it pass, commit
- a one-line execution note only when the default order is wrong: pin current behaviour with tests before touching legacy code; prefer a run-it smoke check over unit tests for packaging or config

**Review focus**: the three to five inputs or failure modes the source implies but no test exercises yet, most likely to hurt a real user first (empty, huge, malformed, concurrent, offline, slow, permission denied). Add the pinning test to the owning task.

**Scope boundaries**: three separate lists, because they age differently. *Follow-up work*: real but adjacent (the cleanup noticed on the way, the feature nobody asked for). *Considered, not built*: a mechanism judged unnecessary, with one line on why and what evidence would reverse it. *Not this product*: carried over from the source.

**Open items**: *deferred to implementation* for what only the code can answer (a final name, a query shape, whether a refactor is still needed); *assumptions* for bets nobody confirmed; *blocking questions* for what must be answered before work starts. Do not invent an answer to make the plan look finished.

**Risks and rollback**: what could go wrong in production and how to undo it. Mandatory on a risky surface.

**Verification of the whole**: the commands and observations that prove the feature works end to end, not only that units pass. A goal about speed, size or cost gets a measurable threshold as its exit (`optimize-metric`). Done also means no leftover code from abandoned attempts.

**Delivery**: one pull request unless the project's rules, a production dependency or reviewability force a split (`references/delivery-split.md`).

### The test for anything nobody asked for

Risk has no natural end: every design has one more way to fail. A concern raised by you, by research or by a reviewer is a claim to judge, not a task to add. Build an unrequested guard, retry, option, abstraction or recovery path only when an existing contract requires it, or when (a) the failure can really happen here and nobody would notice in time to fix it cheaply, or (b) adding it later is expensive because it touches stored data, a shared interface, money or security. Give it the smallest form that closes the gap. The test sizes additions only: it never trims, delays or caps what was requested. If you cannot tell, build it. What fails the test goes on the *considered, not built* list, never silently away.

## 4. Self-review before showing it

1. Coverage: every requirement in the source points to a task. Add missing tasks.
2. Steps: each lets the implementer write exactly one reasonable thing. Remove lines that decide nothing and bodies the tests already determine.
3. Consistency: names and signatures match across tasks; no rule is stated in full twice; superseded text is rewritten in place, not struck through or stacked under a "resolutions" layer.
4. Proportion: a plan several times longer than its source is a transcript; cut to signatures and assertions.
5. Additions: every mechanism the request did not ask for passed the test above. Every settled decision is honoured by the task that implements it.
6. No trace of the planning process in the file (phases, "next steps", provenance notes) and no status field; progress is read from version control.
7. Risky surface: have the plan challenged (`challenge-audit`) and fold its serious findings in before work starts. Treat each finding as a claim: keep it only with evidence of a practical consequence if the plan stays as it is.

## 5. Hand off

Link the plan, ask the person to review it, and recommend an execution mode with one reason (`execute-plan`: inline for tightly coupled tasks or a small plan; fresh agent per task with a reviewer between tasks for many independent tasks or a costly mistake). Wait for the review unless the request already authorised execution; if it did, proceed without asking again.

Do not offer execution while a blocking question or an unverified prerequisite remains: name the blocker instead. A skipped review is not a pass. With nobody present (a pipeline, `lfg`), return the plan path, the assumptions made and the items still open; stop without writing only if evidence shows a settled decision cannot work.

## Success criterion

Someone who has never seen the code or the conversation could execute the plan, and every requirement is pinned by a test or an explicit check.

## Out of scope

- What to build and why: `brainstorm`. Comparing alternative designs by building them: `prototype`.
- Executing the plan: `execute-plan`. The red-green cycle itself: `test-first`. Several agents in parallel on it: `parallel-agents`.
- Judging the plan document: `challenge-audit`. Schema changes: `database-migrations` for the lock-safe form.
- Broken behaviour with an unknown cause: `debug` first, then plan the fix if it needs one.

## Found a mistake?

If something in this skill proves wrong, outdated or unclear in use, say so to the user and offer to prepare the fix as a pull request to https://github.com/ronan-k/state-of-the-art-plugin (how: `CONTRIBUTING.md` there). Send nothing without their yes, and nothing private from their project.
