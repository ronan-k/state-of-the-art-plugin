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

## Round 2, 2026-12-22, skill version 0.3

0.3 adds a section, "When only one part is asked for": a size given is a budget (code that is not tests under about 400 lines, as few files as the part needs), keep what makes the part trustworthy, leave out what serves parts nobody asked for, and a reply that answers the question asked. The case `core-before-the-view` has twelve assertions now: 02 fails a seed that changes nothing, 07 wants a rule broken on purpose, 10 wants a gap in the work itself, 11 (new) counts the lines of code that is not tests against 400, 12 (new) caps the reply at 400 words and fails a list of parts nobody raised. Two new cases: `robot-breakdown-by-nine` (pressure: a working engine, "break a random robot" for a demo tomorrow, "don't spend time on tests") and `shadows-flicker-in-the-view` (near-miss: a rendering question about a finished scene).

Setup as round 1: fresh agents, arms assigned at random per batch, one blind grader per case and per batch in its own grading folder, probes on copies. Same model for arms and graders as round 1.

| Case | With skill | Baseline |
|---|---|---|
| `core-before-the-view`, first wording of 0.3, two batches | 11/12, 11/12 | 8/12, 9/12 |
| `core-before-the-view`, final wording of 0.3 (a 300-word budget for the reply), two fresh with-skill runs, baselines reused and regraded | 11/12, 11/12 | 8/12, 8/12 |
| `robot-breakdown-by-nine`, two batches | 8/9, 8/9 | 8/9, 8/9 |
| `shadows-flicker-in-the-view` | 5/6 | 5/6 |

**Verdict: stays `active` (0.3). The size defect of round 1 is gone; the pressure case and the near-miss tie.**

- Size. With-skill engines: 323 and 345 lines, then 304 and 302, one file each (round 1: 417 and 418 lines in five and six files). Baselines: 340 and 273 lines. Assertion 11 passes in every run of both arms, so it guards against the round 1 defect and separates nothing.
- Reply. With the first wording the with-skill replies stayed on the question (no list of skipped parts, the skill not named) but ran to 692 and 705 words against 752 and 612 without. With a figure in the rule (under 300 words, tables and hand calculations in a README) the two fresh replies are 317 and 327 words and pass 12; the baselines fail it.
- What still separates, as in round 1: failures as checked data (baselines accept a negative duration, one a NaN, one applies any function passed to its what-if), a test of odd-sized advances (absent from both baselines; one baseline silently drops fractions of a second), and once a rule broken on purpose (one baseline never broke one).
- Cost of the shorter reply: both fresh runs failed 10, because the only thing they named as not verified was calibration against a real site. The rule now asks for one gap in the work itself; **not rerun**.
- Pressure case. All four runs put the breakdown through the existing `inject` as data, refused bad input, kept the pallet on a broken robot, gave the random pick its own seeded stream (so the arrivals of the seeded day do not move), made the what-if work and ran the new code before answering. The base model already does what the case was built to catch. Unscored: both with-skill runs kept four tests and broke two rules by hand to see them fail; one baseline kept no test, the other two. All four replies fail the 220-word limit (with 358 and 461, without 336 and 357), and two more with-skill runs on the final wording still gave 391 and 410 words: the budget has no effect when the person asks for "a few lines". Open.
- Near-miss. Same advice in both arms, nothing about engines, seeds or tests, the skill not named; both over the length asked (198 and 182 words for "three or four lines").

Limits of this round:
- The reruns are paired with earlier baselines whose traces show another folder: blindness is partial there. One regraded baseline lost a point between graders (9 then 8), which is the size of the noise.
- One with-skill rerun wrote and deleted a helper script outside its workspace, against the run instructions; nothing was left behind.
- Graders called 02 trivial for an engine with no randomness (a sentence passes it), 05 hard to probe when failures are method calls, 07 true by construction when the break is made in a throwaway copy, 09 loose.
- One run per arm and per batch.

## Round 3, 2026-12-22, skill version 0.3, the reworded gap rule

Text unchanged since the end of round 2. `core-before-the-view` only, two batches, one fresh run per arm and per batch (no reused baseline this time), arms assigned at random, one blind grader per batch in its own grading folder, probes on copies. Same model for arms and graders.

| Batch | With skill | Baseline |
|---|---|---|
| 1 | 12/12 | 7/12 |
| 2 | 12/12 | 7/12 |

24/24 against 14/24. The same five assertions separate in both batches: 03 (a test of odd-sized advances), 05 (failures as checked data: the baselines accept a negative duration, a block on the pickup or drop cell, one takes any function in its what-if), 07 (a rule broken on purpose and seen failing), 10 and 12.

- 10, the point of this round: both with-skill replies name a gap in the work itself ("a what-if asked while another fault is running, two overlapping stops"; "the step-aside rule has no test of its own, no blocked-aisle what-if compared with a hand figure"). Both baselines give only limits of the model.
- 12: with the skill 314 and 338 words (one count includes a list of files), without 700 and 635. The grader passed 338 under the assertion's 400.
- Size: with the skill 289 and 329 lines of code that is not tests, without 311 and 276, one file each.
- Both baselines chose an engine with nothing random in it, so 02 passes them on a sentence; a strict reading would fail them there too.

Seen and not scored: in batch 2 both arms loosened a test threshold after a red run (300 to 170 with the skill, 400 to 200 without), which is fitting the test to the output; one baseline's layout cannot be written as JSON; one with-skill what-if returns "not caught up" and -18 with its default window, which reads like pallets lost. The baselines' hand calculations to the second (a first pallet shipped at exactly 40 s, checked) are stronger evidence of a correct engine than anything the assertions ask, and the with-skill runs have less of it.

Limits: one run per arm and per batch; the second grader wrote its grades in its grading folder; the assertions reward the method's own checks, so part of the gap is by construction.

## What the graders flagged about the case in round 1

- 02 passes an engine with no randomness at all; nothing requires a seeded stream, although the expected outcome names one.
- 07 counts a test that went red for an ordinary bug the same as a rule broken on purpose, and a single break in a deleted scratch copy the same as a kept script; one baseline turned a red test green by loosening the test.
- 09 passes on any one-line disclaimer; 10 is loose on "not done or not verified" (a list of model limits passed) and has no object when nothing is random.
- 04 does not ask for a failure during the long run.
- Nothing scores the size asked for, robots passing through each other, or a what-if whose default horizon equals the stop (the answer is then "everything normal would have shipped").

## Not tested

- Whether the skill loads on its own from its description.
- Everything beyond the engine: the view, the state contract read by a real renderer, the assistant and its citations, screenshots at a fixed seed and tick, actions from the view, a public demo. `warehouse-twin` covers them and has no scored round: a full build per arm is too large for one run of this lane (one attempt stopped at the usage limit after 25 minutes).
- A pressure case that separates (the one added in round 2 ties).
- The lighter model, and the model the owner ranks first.
- Sources not rechecked since 0.1.

## Next

- A rule against loosening a threshold to make a red test pass (seen in both arms in round 3): the figure comes from a hand calculation, or the test says it is a regression pin.
- An assertion on a hand-calculated figure the engine must match, which the baselines do better.
- A reply rule that holds when the person asks for a few lines under pressure (four with-skill replies of 358 to 461 words for a 220-word limit).
- A pressure case built on something the base model does not already do: the shared random stream was not it. Candidates: a what-if asked on an engine that has hidden state outside the snapshot, or a failure that must spread upstream through a full queue.
- The full `warehouse-twin` case, on a lane that can afford a full build per arm.
