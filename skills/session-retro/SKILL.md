---
name: session-retro
description: "Use when an agent session went worse than it should (repeated work, ignored instructions or plans, wrong turns, too many tokens, a skill that did not trigger, the same correction given twice, \"why did that take so long?\"), or periodically on recent sessions: reconstruct what happened from the transcript and the repo, find the causes in the environment (instructions, skills, tools, repo structure, missing checks), and change those so it does not recur. Not for one bug's root cause (debug), recording one lesson (capture-learning) nor judging a document (challenge-audit)."
---

Version 0.1 · Updated 2026-12-19 · Status: to verify · Next review: 2027-01-18

# Session retro: fix the environment, not the agent

When a session goes badly, "the model was dumb" is rarely the actionable cause. More often an instruction was ambiguous, a skill's description did not match how the request was phrased, a check that would have caught the error does not exist, or the repo hides the information the agent needed. Those can be fixed; the fix pays back on every future session.

## 1. Reconstruct

- Pick the scope: this session by default, or the sessions the person names.
- Read the transcript (or its export) and the resulting commits. Build a short timeline: request, key decisions, detours, corrections, outcome.
- Mark the costly moments: repeated work, a correction from the person, a wrong assumption acted on, a long detour, a tool failure, a skill that should have loaded and did not (or loaded and was ignored).

## 2. Find causes in the environment

For each costly moment ask which layer could have prevented it:

| Layer | Typical cause | Typical fix |
|---|---|---|
| Standing instructions | missing, contradictory, too long to be followed | add, reconcile or shorten the rule; put the why next to it |
| Skills | description does not match the user's wording; skill too long; two skills overlap | rewrite the trigger; split; merge; sharpen out-of-scope |
| Repo | information hidden or stale; no obvious entry point | a short guide where the agent looks first; delete stale docs |
| Checks | the error was detectable but nothing detected it | a test, lint rule, hook or CI check |
| Tools and permissions | a tool missing, flaky, or denied | install, fix or allow it, with the right scope |
| The request | ambiguous ask | nothing to change in the environment; note it for the person |

Look for patterns across sessions; one occurrence may be noise, three are a cause.

## 3. Change something

- Propose the smallest change per cause, ranked by how often it would have helped. Make the changes the person approves; each is a small reviewed diff.
- Prefer checks over instructions and short rules over long ones.
- If a skill misfired, rewrite its trigger and test it against the actual wording that failed (`write-skill`).

## 4. Report

The timeline in a few lines, the causes with evidence (quote the transcript moment), the changes made or proposed, and what you could not determine.

## Success criterion

At least one concrete change to the environment that would have prevented the costliest moment, and evidence that the cause was in the environment rather than a guess.

## Out of scope

- One bug's root cause: `debug`. One lesson to keep: `capture-learning`. Authoring or testing a skill: `write-skill`.
