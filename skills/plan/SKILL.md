---
name: plan
description: "Use when work is agreed (a brief, a design, a ticket, a clear request) and has several steps, before touching code, or when asked to plan, break down, sequence or deepen an existing plan, in software or outside it. Produces a plan sized to the work (a few lines in chat up to a durable plan file) that records the decisions an implementer cannot make alone: files, interfaces, exact values, the test that proves each task, order, risks and how to check the whole. Not for discovering what to build (brainstorm), executing the plan (execute-plan), reviewing the plan document (challenge-audit) nor coordinating several agents at once (parallel-agents)."
---

Version 0.1 · Updated 2026-12-19 · Status: to verify · Next review: 2027-01-18

# Plan: write down the decisions, not the code

The brainstorm says **what**; the plan says **how**; execution does it. A plan is the set of decisions the implementer cannot make alone. A plan longer than the code it describes has written the code. A plan full of "handle edge cases" has decided nothing. Aim between.

Research, decide and write. Do not implement while planning: changing code to see what happens is execution.

## 1. Pick the output size first

- **Direct**: one pass, nothing the person would weigh. State the change in a few sentences, offer to do it.
- **Chat brief**: bounded, at most one decision to weigh, no risky surface. Deliver in chat.
- **Durable file**: everything else, and always when the work touches a risky surface (authentication, payments, migrations, external contracts, user data), runs unattended, continues an existing plan, or the person asked for a plan file.

When unsure, take the heavier size. If a read turns up a real decision or a risk, step up before writing.

## 2. Ground it

- Find and keep the upstream source (design, ticket, earlier decisions). The plan argues from it; it travels with the plan.
- Read the code the work will touch, the project's conventions and its existing tests. Follow established patterns; do not restructure on a whim.
- Ask one question at a time, only for decisions the evidence cannot settle. Word confirmations so that "yes" accepts your recommendation.
- If the source covers several independent subsystems, propose one plan per subsystem, each shipping something testable on its own.

## 3. Structure

**Header**: goal in one sentence; approach in two or three; stack; link to the source.

**Global constraints**: project-wide requirements with exact values copied from the source (versions, limits, naming and copy rules, platforms). Every task implicitly includes them.

**File map**: which files are created or changed and what each one is responsible for. Small, focused files with one job each; files that change together live together.

**Tasks**: a task is the smallest unit that carries its own test cycle and could be rejected on its own by a reviewer. Fold setup, config and docs into the task that needs them. Each task lists:
- files (create / modify with line ranges / test)
- interfaces it consumes and produces, with exact names and types, because an implementer sees only their own task
- steps, each one action with a checkable result: write the failing test (name and assertions with the source's exact values), run it and see it fail, implement (exact signature, file, pinned values; a body only for an algorithm the tests do not determine), run and see it pass, commit

**Review focus**: the three to five inputs or failure modes the source implies but no test exercises yet, most likely to hurt a real user first (empty, huge, malformed, concurrent, offline, slow, permission denied). Add the pinning test to the owning task.

**Risks and rollback**: what could go wrong in production and how to undo it. Mandatory on a risky surface.

**Verification of the whole**: the commands and observations that prove the feature works end to end, not only that units pass.

## 4. Self-review before showing it

1. Coverage: every requirement in the source points to a task. Add missing tasks.
2. Steps: each lets the implementer write exactly one reasonable thing. Remove lines that decide nothing and bodies the tests already determine.
3. Consistency: names and signatures match across tasks.
4. Proportion: a plan several times longer than its source is a transcript; cut to signatures and assertions.
5. Risky surface: have the plan challenged (`challenge-audit`) and fold its serious findings in before work starts.

## 5. Hand off

Link the plan, ask the person to review it, and recommend an execution mode with one reason (`execute-plan`: inline for tightly coupled tasks or a small plan; fresh agent per task with a reviewer between tasks for many independent tasks or a costly mistake). Wait for the review unless the request already authorised execution.

## Success criterion

Someone who has never seen the code or the conversation could execute the plan, and every requirement is pinned by a test or an explicit check.

## Out of scope

- What to build and why: `brainstorm`. Comparing alternative designs by building them: `prototype`.
- Executing the plan: `execute-plan`. Several agents in parallel on it: `parallel-agents`.
- Judging the plan document: `challenge-audit`. Schema changes: `database-migrations` for the lock-safe form.
