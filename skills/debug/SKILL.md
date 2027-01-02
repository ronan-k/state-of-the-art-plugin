---
name: debug
description: "Use when something fails or behaves wrong (a bug, a failing or flaky test, an error in logs, a slow path, a build that breaks) and before proposing any fix: reproduce it, read the evidence, form one hypothesis at a time, prove the root cause, fix it with a regression test, and know when to step back after repeated failed fixes. Not for planned feature work (execute-plan), measured performance tuning of a working system (optimize-metric), flaky end-to-end browser test specifics (e2e-testing) nor why an agent session went badly (session-retro)."
---

Version 0.4 · Updated 2027-01-02 · Status: active · Next review: 2027-01-20

# Debug: find the cause before touching the code

The expensive debugging failure is not slowness, it is a confident fix for the wrong cause: the symptom moves, the test goes green by accident, and the real bug ships. The rule that prevents it: **no fix without a proven root cause.** A hard bug spends longer in each step below; it does not skip steps. The only shortcut is for a cause readable straight from the input (typo, missing import) with a one-line fix, and even then say the cause before editing.

## 1. Reproduce

- Get the exact failure: command, input, environment, full error and stack, first occurrence. Read error messages to the end; they often name the cause.
- If the bug came as a ticket, read the whole thread and weigh the latest comments most: they often carry narrowed scope, new repro steps or a fix that already failed. If the person says they have been stuck on it, ask what they tried before you repeat it.
- **The reporter's explanation is a claim, not a spec.** "It fails because X does Y" mixes a symptom, which you reproduce, with an account of the code, which you check. Before the first edit, find the lines that confirm or refute that account and say which it is. If they refute it, say so with the file and line, ask before acting on it, and do not change the code so that the account becomes true. Evidence is one preprint on Python repositories, where a user misread an agent's explanation of the code (bug reports themselves were not tested): four of six agent setups acted on nearly every false claim, mostly after reading the line that disproved it, and the other two handled 46% and 86% correctly. Telling them to check the message against the explanation and the repository, and to ask if it showed a misunderstanding, raised all six to 96% or more, and cost 5 to 12 points of action on true claims. Not measured with this skill.
- Reproduction is done when you hold one named, repeatable check (test, script, request, CLI run) that you have run and seen fail on the reported symptom, not on some error nearby. That check is the instrument for every later step. Reading the code and "seeing the problem" is not reproduction.
- Cannot build such a check? Say what you tried and what is missing, and ask for the environment, a captured artifact or leave to proceed on observation alone. Do not start theorising as if it had reproduced.
- Intermittent? Run it many times to get a failure rate, then compare a pass and a fail one variable at a time (data, test order, parallelism, timing, environment) until one difference decides the outcome.
- Got slower than it was (a regression)? The check is a number. Profile or time each stage before choosing a suspect, and name what bounds the number (CPU, a lock, a pool, a round trip, the measuring setup). Without a named bound the explanation is inconclusive. Code that was never fast and must simply become faster is not a defect: that is `optimize-metric`, with its own loop, and it does not need a failing test staged around it.

## 2. Read before guessing

- Check the ground first, because each of these is a frequent false lead: right branch, dependencies installed and current, the runtime version actually active, required variables present and non-empty, no stale build output, local services up.
- **Uncommitted work is a suspect, not background.** Often the in-progress edit is the bug. If the changed files can reach the failure, set the work aside, rerun the check, and restore it; both outcomes are evidence. The safe procedure is in `references/techniques.md`. If the edit is the cause, report it; never commit someone's unfinished work as "the fix".
- What changed? Recent commits, dependency bumps, config, data, infrastructure. For "it used to work", bisect with the reproduction check as the judge instead of reading diffs for something that looks wrong.
- Search the tracker and review history for the symptom and error string. History in the repository cannot show an open fix in flight, and a merged attempt that did not cure the bug is proof that approach fails.
- Find a working example of the same thing in the codebase and list every difference from the broken one, including the ones that "cannot matter". If the code follows a reference pattern, read the reference fully, not a skim.
- In a multi-component path (UI → API → service → database), instrument each boundary and log what goes in and out once, to locate the layer that first breaks, before reasoning about any one layer.
- Trace bad values backwards to where valid state first became invalid, not where it explodes. Read the code to form a guess, then confirm with observed values; assumed values lie.
- Evidence leaks. Keep credentials out of command lines, capture verbose output to a file, and show only redacted excerpts. If redaction removes what the diagnosis needs, ask instead of un-redacting.

## 3. One hypothesis at a time

- First list what your understanding takes for granted (the framework does what you expect, the function does what its name says, config loads before this runs) and mark each verified or assumed. Many wrong hypotheses are right ideas tested on a wrong assumption.
- State the hypothesis in one sentence: "X fails because Y, which predicts Z." It needs at least one concrete observation behind it (a value, a log line, a difference from the working case). "Seems off" is not evidence; go back and instrument.
- Before testing it, name one competing explanation and why it ranks lower. Share the ranking; the person's domain knowledge often reorders it at once.
- A useful prediction names something you have not looked at yet, in another path or scenario. A prediction that restates the hypothesis cannot fail, so it tests nothing.
- Design the cheapest experiment whose result would prove it wrong. Change one variable. Predict the result before running it.
- Wrong? Say what evidence killed it and discard it fully. Do not stack a second change on the first, and do not retry a variant of the same theory ("maybe the other branch").
- **Gate:** move to the fix only when you can walk from trigger to symptom with no gap. "Somehow X leads to Y" is a gap. Only the person can decide to proceed on a best guess.
- Say "I don't know yet" rather than present a plausible story as the cause.

## 4. Fix

Present the findings before any edit: the causal chain with file and line, the proposed fix, which tests change, and any existing ticket or open fix. If the request did not already ask for a fix, offer the choice (fix now, diagnosis only, or rethink the design with `brainstorm` when no fix inside the current design removes the mechanism).

1. Give the regression test a home in the tests that already own the behaviour: an existing failing test, a too-heavily-mocked test to strengthen, or a new one only if none fits. Write it the `test-first` way and see it fail because of the bug, not because of setup. If no reachable seam can trigger the bug as it really happened, do not write a shallow test for comfort; report the missing seam and use the reproduction check as the red-green proof.
2. A failing test that asserts deliberate behaviour is not a bug. A fix that would reverse a contract, default or product decision is a decision for the person, not a repair. Never weaken, skip or mock an assertion to get green.
3. Fix the cause at its source with the smallest change. Not the symptom, not a catch-and-ignore, not a retry that hides it. No drive-by cleanup.
4. Search for other code making the same mistake or resting on the same wrong assumption. Every such site is part of this fix, not a follow-up; a site where the construct is correct is not one.
5. Run the new test, then the original reproduction check on the original scenario (not only the minimised one), then the suite for everything touched. If the fix rests on several guards, remove each alone and confirm the test goes red; a guard whose removal stays green is unproven.
6. Reread the diff. Account for callers, fixtures and docs that state the rule you changed. If you added an early return or widened a fallback, name what that path now skips or swallows. Remove all debug instrumentation (one shared marker makes that a single search).
7. When several sites repeated the mistake, extra checks at more layers do not stop the next caller. Prefer a structural change: one helper every site goes through, a type that cannot hold the bad state, a lint rule or test that fails on the pattern. Keep it separate from the minimal fix. If the failing operation is destructive or irreversible, also guard the operation itself.
8. If the deciding fact took a deep dig because no log, metric or error showed it, propose the cheap always-on signal that would have. A proposal, not part of the fix.
9. Prove the claim with `verify-before-done`; if the diagnosis corrected a wrong belief, capture it (`capture-learning`). Landing the change is `commit-and-pr`: only the files this fix touched.

When the defect is in text a model reads (a prompt, a skill), a test that the text is present proves only that the edit landed. The red-green proof is a model run on old and new text; if that run cannot happen, say the fix is unverified.

## 5. Step back

- Two or three hypotheses dead, or three failed fixes: stop trying and diagnose why. Hypotheses pointing at different subsystems mean a design problem. Evidence that contradicts itself means your model of the code is wrong; reread the path without assumptions. Works here but not in CI or production means compare environments. A fix that works while its prediction failed is a symptom fix; the cause is still live.
- Fixes that trade one failure for another (A returns when B is fixed) mark two requirements that cannot both hold without a larger change. That is a decision to bring to the person, with both failures and the options named. One new failure appearing once is ordinary progress; a recurrence caused by an outside change (a merge, a dependency bump) is not oscillation.
- A second symptom in the same subsystem is a signal to review the subsystem as a whole, not to patch the second spot.
- When investigation shows the cause really is external or timing you do not control, handling it (bounded retry, timeout, clear error) plus monitoring is legitimate, with what you ruled out written down. Be suspicious: most "no root cause" verdicts are an unfinished investigation.
- Under time pressure, sunk cost or a senior voice saying "I have seen this a hundred times", the urge to skip steps is strongest, and that is when guessing costs most. An experienced guess is a good first hypothesis, still to be tested.
- Independent hypotheses in separate subsystems can be probed by read-only agents in parallel (`parallel-agents`). That saves time, not rigour.

## Red flags in your own reasoning

"Quick fix now, investigate later" · "probably X" without an experiment · "this should work" without a tested prediction · several changes at once · "it passes now" without knowing why · a list of fixes before any tracing · a fix that adds a sleep, a retry or a broad exception handler · "one more try" after two failures.

From the person, "stop guessing", "is that not happening?" or "will it show us?" mean the same thing: you assumed instead of observing. Go back to evidence.

## Success criterion

You can state the root cause in one sentence, walk the chain from trigger to symptom without a gap, show the experiment that proved it, and point to a check that failed before the fix and passes after, on the original scenario.

## Out of scope

- Improving a metric on a working system: `optimize-metric`. Flaky browser tests in depth: `e2e-testing`.
- A whole agent session that went wrong: `session-retro`. Planned work: `execute-plan`.
- Reviewing, committing and opening the pull request for the fix: `review-diff`, `commit-and-pr`.

Reference: `references/techniques.md` (setting uncommitted work aside safely, tracing instrumentation, finding the test that pollutes, waiting on conditions instead of sleeps).

## Found a mistake?

If something in this skill proves wrong, outdated or unclear in use, say so to the user and offer to prepare the fix as a pull request to https://github.com/ronan-k/state-of-the-art-plugin (how: `CONTRIBUTING.md` there). Send nothing without their yes, and nothing private from their project.
