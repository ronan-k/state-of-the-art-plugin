---
name: verify-before-done
description: "Use whenever you are about to say work is done, fixed, passing, deployed or ready (in a message, a commit, a PR, a ticket or a report): run the command or observe the behaviour that proves the claim in this session, read the actual output, and report exactly what was and was not verified. Not for building a separate judge for work the agent cannot grade itself (agent-harness), the testing method itself (test-first, e2e-testing) nor reviewing someone's diff (review-diff)."
---

Version 0.1 · Updated 2026-12-19 · Status: to verify · Next review: 2027-01-18

# Verify before done: evidence first, claim second

"Should work now" is the most expensive sentence an agent writes. The person relies on it, ships on it, and finds out later. The rule is simple: **no completion claim without fresh evidence from this session that proves that exact claim.**

## 1. The gate

Before any claim of success:
1. **Name the claim** precisely: "the login bug is fixed", "all tests pass", "the page renders on mobile".
2. **Find what proves it.** The command, the observation, the measurement that would come out differently if the claim were false.
3. **Run it now**, in full. Not an earlier run, not a subset, not another agent's report.
4. **Read the output**: exit code, counts, failures, warnings, the actual rendered result.
5. **Claim only what the evidence supports**, with the evidence attached or quoted briefly.

## 2. What counts as proof

| Claim | Proof | Not proof |
|---|---|---|
| Tests pass | the full relevant suite run now, zero failures | "the one I changed passes", an old run |
| Bug fixed | the original reproduction now behaves correctly, plus a regression test that failed before | the code looks right |
| Builds | the build command exits 0 | the linter passed |
| UI works | the page observed in a browser at the relevant sizes and states, console clean | the component compiles |
| Deployed | the live endpoint returns the new behaviour | the pipeline started |
| Requirements met | each requirement checked off against the spec, line by line | tests pass |
| A subagent's task is done | its diff read and its checks rerun | its summary says so |

## 3. Reporting honestly

- Separate **verified**, **not verified** (and why: no access, no device, too long) and **not done**.
- Give failures with their output; do not paraphrase them into something softer.
- Never "should", "probably" or "seems to" about something you could have checked.
- If verification is impossible here, say what the person must run and what output means success.

## 4. When it bites

Before commits, PRs, ticket updates, moving to the next task, delegating onward, and every summary at the end of a turn. Fatigue and a long session make skipping tempting; that is when it matters most.

## Success criterion

Every success statement in your report can be traced to a check run in this session, and nothing unverified is presented as done.

## Out of scope

- A separate skeptical judge and done-contract for work the builder cannot grade (taste, long autonomous builds): `agent-harness`.
- How to write the tests: `test-first`, `e2e-testing`. Reviewing a diff: `review-diff`.
- General verification habits with a coding agent: `claude-code-fundamentals` (this skill is its completion gate).
