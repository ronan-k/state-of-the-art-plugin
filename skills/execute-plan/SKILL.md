---
name: execute-plan
description: "Use when a plan, spec or concrete build request exists and must be carried out end to end in this session: choosing inline execution or a fresh agent per task with a review gate between tasks, keeping the plan as the live checklist, handling a step that turns out wrong, committing at green boundaries, and stopping at the right point (local verification, or hand over to shipping). Not for writing the plan (plan), open-ended bugs (debug), several agents on separate parts at the same time (parallel-agents) nor work the agent cannot judge itself, such as taste or a long autonomous build (agent-harness)."
---

Version 0.1 · Updated 2026-12-19 · Status: to verify · Next review: 2027-01-18

# Execute a plan: follow it, check it, and say when it is wrong

A good plan fails in execution in three ways: the agent drifts from it, the agent follows it past the point where it stopped matching reality, or the agent declares victory on evidence it never collected. This skill guards against all three.

## 1. Before the first edit

- Read the whole plan and its source document. List anything unclear, contradictory or impossible given the code as it is now. Raise those first, in one message; do not guess through them.
- Work on an isolated branch or worktree, never directly on the default branch.
- Run the existing test suite once. A red baseline is recorded before you start, so you never inherit someone else's failure as yours.
- Turn the tasks into the visible task list. One task in progress at a time.

## 2. Choose the mode

| Mode | When | How |
|---|---|---|
| Inline | few tasks, tightly coupled interfaces, or no subagent tool | you implement every task; one fresh reviewer on the whole branch at the end |
| Fresh agent per task | many independent tasks, or a shipped mistake would be costly | per task: an implementer gets only that task, the global constraints and the interfaces it consumes; a separate reviewer checks it against the plan, then a code-quality pass; fix before the next task starts |

Per-task agents cost a fresh context each, so use them when isolation buys quality, not by habit. Give each agent the exact files and interfaces; never make it rediscover the plan.

## 3. The task loop

1. Write the failing test the plan names; watch it fail for the expected reason (`test-first`).
2. Make it pass with the smallest change that fits the plan's interface.
3. Run the task's checks, then the wider suite for what the change can touch.
4. Commit at the green boundary with a message that says why.
5. Tick the task; move on.

**When the plan is wrong.** Reality beats the plan, but silently diverging is the worst outcome. If a step cannot work as written (an API does not exist, a value contradicts the spec, a dependency is missing), stop that task, explain the mismatch and the smallest fix, and get agreement before diverging on anything that changes behaviour, scope or an interface. Fix pure mechanics (a wrong path, a typo in a name) and note them.

**When stuck.** Three failed attempts on the same step means the model of the problem is wrong: switch to `debug`, do not try a fourth variant.

## 4. Finish

- Run every check the plan's "verification of the whole" lists, and observe the feature working the way a user would (`verify-before-done`).
- Walk the plan's review-focus list: each risky input has a test that passes.
- Report what was done, what diverged from the plan and why, and what was not done or not verified. Never round a partial result up.
- Then stop, or hand over to shipping (`commit-and-pr`) if the request covers it.

## Success criterion

Every task in the plan is either done with evidence or explicitly reported as not done, and every divergence from the plan was surfaced, not discovered later in review.

## Out of scope

- Writing or deepening the plan: `plan`. Root-causing a failure: `debug`.
- Several agents working in parallel on one product: `parallel-agents`. A separate skeptical judge for work the builder cannot grade: `agent-harness`.
- Commit messages, PRs and integration: `commit-and-pr`. Reviewing the final diff: `review-diff`.
