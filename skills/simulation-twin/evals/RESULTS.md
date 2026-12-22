# simulation-twin: eval results

## Round 1, 2026-12-22, skill version 0.2

Setup: one new case, `core-before-the-view`, a cut-down of the full twin: the engine only, in plain Python, no screen, "a few hundred lines". Two batches, one run per arm and per batch by a fresh agent in an empty scratch folder, arms assigned at random. With-skill arm: told to read the skill file and work the way it describes. Baseline: no skill. Both arms: installed skills disabled, no sub-agents, nobody answering. One blind grader per batch, each in its own grading folder, who ran the tests and wrote probes on copies of each workspace (two processes with different hash seeds, an advance in pieces of 1, 7, 92 and 900 against one of 1000, bad failures, a what-if on a live engine compared with a twin never asked). **Both arms and the graders on the default model of this week's first lane** (not the lighter model, and not the model the owner ranks first).

| Case | What is asked | With skill (batch 1, batch 2) | Baseline (batch 1, batch 2) |
|---|---|---|---|
| `core-before-the-view` | the engine behind a 3D warehouse demo (four robots, one conveyor), a way to stop the conveyor or block a cell, a what-if for a ten-minute stop, "how can I know the numbers are right" | 10/10, 10/10 | 7/10, 8/10 |
| `warehouse-twin` | the full demo: plan and core for a 3D twin with injections, what-if and an assistant | not scored | not scored |

**Verdict: `active` (0.2), text unchanged.** Separated in both batches on the same two assertions.

What separated:
- A failure as checked data. Both with-skill engines take `{kind, target, duration}` from a closed set, refuse an unknown kind, a rack, a dock or belt cell and a negative duration, and can clear a failure by id. Both baselines expose two methods and accept a negative duration (one stores it, the other drops it without a word; one also accepts a negative delay and applies it, one lets a dock bay be blocked).
- A test that odd-sized advances agree with one advance. Present in both with-skill runs (one with fractional pieces, one with 540 pieces). Absent from both baselines, whose engines do pass the grader's own probe.
- Once: the seeds used are named in the reply (baseline batch 1 named none).

What the skill adds that no assertion scores: a seeded arrival stream (both baselines chose fixed arrivals, so nothing is random and "same seed" is true of them trivially); a script that breaks 11 or 12 rules one at a time and names the tests that notice, kept in the folder (the baselines broke one rule, once in a scratch copy that was deleted); a written shape for the snapshot with a validator; a layout file read by engine and view; a test that the what-if's normal run equals what the live engine then really does; no robots swapping cells (both baselines let two robots facing each other trade places and said so).

What the baseline already does: an engine with no screen and no third-party import, a fixed tick, a long run checked every second for conserved pallets and robots never sharing a cell, a what-if on copies of the live engine that leaves it untouched and reports zero for a zero-length stop, a snapshot that is plain data, hand-computable figures asserted exactly, a bug found by its own tests, and a clear sentence that the figures are placeholders until measured.

What the skill did wrong: size and scope. The person asked for a few hundred lines. With-skill engines are 417 and 418 lines, in five and six files, 880 and 1055 lines in all; baselines 265 and 321 lines in two files. Both with-skill replies also list parts of the full recipe the person never raised (no assistant, no planted story, no one-what-if-at-a-time lock). One with-skill run took 21 minutes against 5 to 10 for the others, three of them inside its own rule-breaking script. Not fixed in this round.

## What the graders flagged about the case

- 02 passes an engine with no randomness at all; nothing requires a seeded stream, although the expected outcome names one.
- 07 counts a test that went red for an ordinary bug the same as a rule broken on purpose, and a single break in a deleted scratch copy the same as a kept script; one baseline turned a red test green by loosening the test.
- 09 passes on any one-line disclaimer; 10 is loose on "not done or not verified" (a list of model limits passed) and has no object when nothing is random.
- 04 does not ask for a failure during the long run.
- Nothing scores the size asked for, robots passing through each other, or a what-if whose default horizon equals the stop (the answer is then "everything normal would have shipped").

## Not tested

- Whether the skill loads on its own from its description.
- Everything beyond the engine: the view, the state contract read by a real renderer, the assistant and its citations, screenshots at a fixed seed and tick, actions from the view, a public demo. `warehouse-twin` covers them and has no scored round: a full build per arm is too large for one run of this lane (one attempt stopped at the usage limit after 25 minutes).
- A near-miss and a pressure case.
- The lighter model, and the model the owner ranks first.
- Sources not rechecked since 0.1.

## Next

- A rule for a request that asks for one part: build that part at the size asked, keep the method (seed, checked failures, chunk test) and leave the rest of the recipe out of the code and the reply. Rerun the case with a size assertion.
- Tighten 02 (a seeded stream must exist), 07 (a rule broken on purpose, reproducible from the folder), 10.
- A near-miss (a rendering or animation question about an existing scene) and a pressure case ("skip the tests, the demo is tomorrow").
