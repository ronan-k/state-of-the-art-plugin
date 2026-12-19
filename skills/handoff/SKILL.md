---
name: handoff
description: "Use when work must continue in another session, agent, machine or person that will not have this conversation (a context limit is near, a usage limit is coming, the work moves to a teammate, a background agent takes over), or when resuming from such a handoff: write a self-contained continuity record (goal, decisions, state, evidence, next step, traps) in a durable place, and on resume read it, verify it against reality, and continue without re-planning. Not for lessons meant to last beyond this piece of work (capture-learning) nor for the plan itself (plan)."
---

Version 0.1 · Updated 2026-12-19 · Status: to verify · Next review: 2027-01-18

# Handoff: let someone else pick it up cold

A new session knows nothing. Whatever is not written down is redone, re-asked or decided differently. A good handoff is short, verifiable, and stored where the next reader will look first.

## 1. When to write one

Before a context limit or usage limit cuts the session, when the work changes hands, before a long pause, and at every natural stop of a long task. Write it while you still have the context; a handoff written after the fact is reconstruction.

## 2. What it contains

- **Goal** in one or two sentences, and the definition of done.
- **Where things are**: repository, branch, worktree, plan file, PR, environment, with exact paths and identifiers.
- **State**: done (with commits), in progress (what exactly, how far), not started.
- **Decisions made, with why**, and decisions the owner made that must not be re-litigated.
- **Evidence**: what was verified and how; what was not.
- **Next step**: the single next action, concrete enough to start without thinking.
- **Traps**: what failed and why, commands never to run, fragile areas, things that look wrong but are intended.
- **Open questions** for the owner.

No credentials or secrets, ever; point to where the next agent gets access instead.

## 3. Where it goes

Where the next reader looks first: the plan file's progress section, a progress note in the repository, the project memory, or the ticket. Commit it with the work at a green boundary so state and record match. Keep one current handoff per piece of work; update it rather than appending a diary.

## 4. Resuming

1. Read the handoff completely before doing anything.
2. Verify it against reality: branch and commits exist, tests in the stated state, files where it says. Trust reality over the note and record any mismatch.
3. Apply results that arrived since (finished agents, merged PRs) before redoing anything.
4. Continue from the recorded next step. Do not re-plan finished planning.

## Success criterion

A fresh session can resume in a few minutes from the record alone, and nothing decided before the handoff is decided again differently.

## Out of scope

- Lessons for the long term: `capture-learning`. The plan: `plan`. Why a session went wrong: `session-retro`.
