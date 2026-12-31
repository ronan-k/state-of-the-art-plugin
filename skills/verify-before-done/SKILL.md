---
name: verify-before-done
description: "Use whenever you are about to say work is done, fixed, passing, deployed or ready (in a message, a commit, a PR, a ticket or a report): run the command or observe the behaviour that proves the claim in this session, read the actual output, and report exactly what was and was not verified. Not for building a separate judge for work the agent cannot grade itself (agent-harness), the testing method itself (test-first, e2e-testing) nor reviewing someone's diff (review-diff)."
---

Version 0.4 · Updated 2026-12-31 · Status: to verify · Next review: 2027-01-20

# Verify before done: evidence first, claim second

"Should work now" is the most expensive sentence an agent writes. The person relies on it, ships on it, and finds out later. The rule is simple: **no completion claim without fresh evidence from this session that proves that exact claim.**

## 0. A request with several requirements: list them before the work

The check at the end can only cover what is still in view. When a request, issue or spec asks for more than one thing, write the requirements as a numbered list **before** changing anything, in the person's words and with their exact values, including the ones phrased in passing ("and keep the old export working"). Add to the list when the request changes. Before the claim, give each line its own check and result: passed, failed, not verified or not done. Tests written from the part you understood first pass while the rest of the request is missing, and the more requirements there are, the likelier that is.

A single-requirement fix needs no list.

## 1. The gate

Before any claim of success:
1. **Name the claim** precisely: "the login bug is fixed", "all tests pass", "the page renders on mobile".
2. **Find what proves it.** The command, the observation, the measurement that would come out differently if the claim were false.
3. **Run it now**, in full. Not an earlier run, not a subset, not another agent's report. A run that predates your last edit is an earlier run, however small the edit.
4. **Read the output**: exit code, counts, failures, warnings, the actual rendered result. The exit code is the command's own: piped through `tail` or `grep`, the status you see belongs to the last command of the pipe, and a failed build prints 0.
5. **Claim only what the evidence supports**, with the evidence attached or quoted briefly. If the output does not confirm the claim, the report is the actual state with that output, not a softer version of the claim.

The gate covers the meaning, not a list of words. "Great, that's sorted", a cheerful tone, a ticked checklist item or silently moving to the next task all tell the person the work is good. If the check has not run, none of them is available yet; rewording a claim so it sounds like less of a claim is the same skip.

## 2. What counts as proof

| Claim | Proof | Not proof |
|---|---|---|
| Tests pass | the full relevant suite run now, zero failures | "the one I changed passes", an old run |
| Bug fixed | the original reproduction now behaves correctly, plus a regression test that failed before | the code looks right |
| Regression test is real | seen failing with the fix removed, then passing with it restored | it passes once, with the fix in place |
| Builds | the build command exits 0 | the linter passed (it does not compile anything) |
| Lint or types clean | the tool run over the whole scope, zero errors | a few files checked and the rest assumed |
| UI works | the page observed in a browser at the relevant sizes and states, console clean | the component compiles |
| Deployed | the live endpoint returns the new behaviour | the pipeline started |
| Requirements met | each requirement checked off against the spec, line by line | tests pass |
| A subagent's task is done | the diff exists in version control, was read, and its checks rerun | its summary says so |

Two of these deserve a reason. A regression test written after the fix has never been seen to fail, so it may assert nothing: take the fix out, watch it go red for the right reason, put the fix back, watch it go green. And "requirements met" starts by re-reading the plan or spec, because the checklist built from memory is the one that forgets the item you skipped.

## 3. Reporting honestly

- Separate **verified**, **not verified** (and why: no access, no device, too long) and **not done**.
- Give failures with their output; do not paraphrase them into something softer.
- Never "should", "probably" or "seems to" about something you could have checked.
- If verification is impossible here, say what the person must run and what output means success.

## 4. When it bites

Before commits, PRs, ticket updates, moving to the next task, delegating onward, and every summary at the end of a turn. Fatigue and a long session make skipping tempting; that is when it matters most.

The thoughts that precede a skipped check are recognisable, and each has a plain answer:

- **"I'm confident."** Confidence is a feeling about the code; the check is a fact about it. Being wrong while confident is the common case, not the rare one.
- **"A partial check is enough."** The subset you ran is the part you were already thinking about. Breakage lives in the part you were not.
- **"The other tool passed."** Each tool proves only its own question: lint is not a build, a build is not a test run, a test run is not the behaviour in the browser.
- **"The agent said it succeeded."** A delegate's report describes what it intended. Its diff and a rerun describe what happened.
- **"Just this once", or "the change is trivial".** One-line changes break builds as well as large ones, and the check is cheapest exactly when the change is small.

## Success criterion

Every success statement in your report can be traced to a check run in this session, and nothing unverified is presented as done.

## Out of scope

- A separate skeptical judge and done-contract for work the builder cannot grade (taste, long autonomous builds), and enforcing this gate in code (a stop gate that blocks "done" without a recorded check): `agent-harness`.
- How to write the tests: `test-first`, `e2e-testing`. Reviewing a diff: `review-diff`.
- General verification habits with a coding agent: `claude-code-fundamentals` (this skill is its completion gate).

## Found a mistake?

If something in this skill proves wrong, outdated or unclear in use, say so to the user and offer to prepare the fix as a pull request to https://github.com/ronan-k/state-of-the-art-plugin (how: `CONTRIBUTING.md` there). Send nothing without their yes, and nothing private from their project.
