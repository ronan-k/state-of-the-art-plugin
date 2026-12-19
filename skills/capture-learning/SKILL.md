---
name: capture-learning
description: "Use right after a problem is solved, a mistake is corrected, or a non-obvious fact is verified, when the lesson would save time if it were remembered (a bug class, a gotcha, a convention the agent broke, a procedure that worked): put it in the cheapest durable form that will actually fire next time (a test, a lint rule or check, a written standard, a skill, a dated note) and refresh old learnings that the code has since contradicted. Not for an investigation of why a whole session went badly (session-retro), writing a full skill from scratch (write-skill) nor handing work to another session (handoff)."
---

Version 0.1 · Updated 2026-12-19 · Status: to verify · Next review: 2027-01-18

# Capture a learning: make the next time cheaper

Each solved problem can make the next one easier, or be solved again from zero in a month. The difference is whether the lesson lands somewhere that fires at the right moment. A note nobody reads is not capture; a failing check is.

## 1. Decide whether it is worth keeping

Keep it if it was non-obvious, cost real time, is likely to recur, or corrected a mistake an agent would make again. Skip it if the code, the git history or the project's docs already say it, or if it only mattered to this conversation.

## 2. Choose the cheapest form that fires

From strongest to weakest:

| Form | When | Why |
|---|---|---|
| Test | a behaviour that must never regress | fails automatically, no one has to remember |
| Lint rule, type, hook or check | a pattern that must never appear (a banned call, a missing guard) | blocks at write or commit time |
| Written standard | a convention a check cannot express | read by reviewers and agents in the project's instructions |
| Skill or procedure | a multi-step way of doing something that worked | loaded when the task matches |
| Dated note (fact) | a fact about a system, an org, an API, a quirk | looked up before discovery work |

A fact goes to the project's knowledge store; a procedure goes to a skill. Both carry the date they were verified and how. Prefer moving up the table: a note that keeps being needed is a candidate for a check.

## 3. Write it so it can be found and trusted

- **Trigger first**: when does this apply? Name the symptom, the error text, the file or the situation someone will be in.
- **The lesson** in one or two sentences, then the evidence (the failing case, the commit, the doc) and the fix.
- **Why**, so a later reader can judge an edge case instead of following blindly.
- **Date and scope**: verified on what version, which environment, until when it should be rechecked.
- Update an existing entry rather than adding a near-duplicate; link related entries.

## 4. Refresh

Learnings rot. When you touch an area, check its notes against the current code: still true → re-date; partly true → correct; contradicted → remove or mark superseded with the replacement. A wrong learning is worse than none, because it is trusted.

## Success criterion

The next person or agent who meets the same situation is stopped, warned or guided automatically, without having to remember this conversation.

## Out of scope

- Why a session went badly overall and what in the environment to change: `session-retro`.
- Authoring and testing a full skill: `write-skill`. Continuing work elsewhere: `handoff`.
