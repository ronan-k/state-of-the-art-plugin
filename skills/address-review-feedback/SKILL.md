---
name: address-review-feedback
description: "Use when review feedback arrives on your work (comments on a pull request, a reviewer's list, a bot's findings, a colleague's message) and before changing anything: read all of it, check each point against the code, push back with evidence when a point is wrong, apply the valid ones one at a time with tests, and close every thread with what was done. Not for reviewing someone else's diff (review-diff), deciding review policy (review-policy) nor challenging a document you were sent (challenge-audit)."
---

Version 0.1 · Updated 2026-12-19 · Status: to verify · Next review: 2027-01-18

# Address review feedback: judge first, then fix

Two opposite failures: applying every comment blindly (including the wrong ones, which introduces bugs politely) and defending the code by reflex. Feedback is a set of claims about the code. Each one is checked like any other claim.

## 1. Read everything before acting

- Collect all feedback in one place: inline comments, general comments, review summaries, bot findings, resolved and unresolved threads.
- Group by theme; spot duplicates and contradictions between reviewers.
- If an item is unclear, ask a specific question before implementing anything that depends on it. Do not implement the parts you understand and guess the rest.

## 2. Evaluate each item

For each one, check against the actual code and context:
- Is it technically correct for this codebase (not in general)?
- Does it break existing behaviour, a test, a platform, or a decision the owner already made?
- Is the reviewer missing context the code or plan has?
- Is it in scope for this change, or a follow-up?

Verdicts: **valid → fix**, **valid but out of scope → propose a follow-up**, **wrong → reply with evidence** (the line, the test, the constraint), **preference with no correctness impact → accept or decline briefly, following the owner's taste**.

Skip performative agreement ("great catch!", "you're absolutely right"). State what you will do and why.

## 3. Apply

- Order: blocking issues first, then simple fixes, then larger ones.
- One item at a time; run the relevant tests after each; commit in small units so each fix can be reviewed.
- When a fix changes behaviour beyond the comment, say so in the reply.

## 4. Close the loop

- Reply in each thread: what changed (with the commit), or why not.
- Resolve threads only where the convention allows the author to; otherwise leave them for the reviewer.
- Verify the replies were actually posted and the new commits pushed before saying feedback is addressed.
- Summarise for the person: fixed, declined with reason, deferred to follow-up, questions still open.

## Success criterion

Every feedback item has a visible outcome, no wrong suggestion was applied, and no valid one was silently dropped.

## Out of scope

- Reviewing a diff yourself: `review-diff`. Who must review what: `review-policy`.
- Committing and pushing: `commit-and-pr`. Challenging a document: `challenge-audit`.
