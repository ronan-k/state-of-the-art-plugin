---
name: debug
description: "Use when something fails or behaves wrong (a bug, a failing or flaky test, an error in logs, a slow path, a build that breaks) and before proposing any fix: reproduce it, read the evidence, form one hypothesis at a time, prove the root cause, fix it with a regression test, and know when to step back after repeated failed fixes. Not for planned feature work (execute-plan), measured performance tuning of a working system (optimize-metric), flaky end-to-end browser test specifics (e2e-testing) nor why an agent session went badly (session-retro)."
---

Version 0.1 · Updated 2026-12-19 · Status: to verify · Next review: 2027-01-18

# Debug: find the cause before touching the code

The expensive debugging failure is not slowness, it is a confident fix for the wrong cause: the symptom moves, the test goes green by accident, and the real bug ships. The rule that prevents it: **no fix without a proven root cause.**

## 1. Reproduce

- Get the exact failure: command, input, environment, full error and stack, first occurrence. Read error messages to the end; they often name the cause.
- Make it fail on demand with the smallest reproduction you can. A bug you cannot reproduce is one you cannot prove fixed.
- Intermittent? Capture timing, ordering, shared state, concurrency, data and environment differences between a pass and a fail. Run it many times and count.

## 2. Read before guessing

- What changed? Recent commits, dependency bumps, config, data, infrastructure. `git bisect` turns "it used to work" into one commit.
- Find a working example of the same thing in the codebase and compare it line by line with the broken one.
- In a multi-component path (UI → API → service → database), instrument each boundary and log what goes in and out once, to locate the layer that first breaks, before reasoning about any one layer.
- Trace bad values backwards to where they are created, not where they explode.

## 3. One hypothesis at a time

- State it in one sentence: "X fails because Y, which predicts Z."
- Design the cheapest experiment whose result would prove it wrong. Change one variable. Predict the result before running it.
- Wrong? Discard it fully; do not stack a second change on the first.
- Say "I don't know yet" rather than present a plausible story as the cause.

## 4. Fix

1. Write a test that fails because of the bug, for the right reason.
2. Fix the cause at its source, the smallest change that removes it. Not the symptom, not a catch-and-ignore, not a retry that hides it.
3. Run the new test, then the suite for everything the change touches.
4. Ask whether the same cause can bite elsewhere (same pattern, same misuse) and check those spots.
5. If the lesson generalises, capture it (`capture-learning`).

## 5. Step back

- Three failed fixes, or each fix revealing a new problem somewhere else, means the design or your model of it is wrong. Stop patching; question the architecture and discuss before attempt four.
- A second symptom in the same subsystem is a signal to review the subsystem as a whole, not to patch the second spot.
- Under time pressure the urge to skip steps is strongest; that is exactly when guessing costs most.

## Red flags in your own reasoning

"Quick fix now, investigate later" · "probably X" without an experiment · several changes at once · "it passes now" without knowing why · a fix that adds a sleep, a retry or a broad exception handler.

## Success criterion

You can state the root cause in one sentence, show the experiment that proved it, and point to a test that failed before the fix and passes after.

## Out of scope

- Improving a metric on a working system: `optimize-metric`. Flaky browser tests in depth: `e2e-testing`.
- A whole agent session that went wrong: `session-retro`. Planned work: `execute-plan`.
