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

## Round 4, 2026-12-23, skill version 0.4, a source for every figure in a test

0.4 adds one paragraph to section 4 (every figure in a test has a source that can be named: a calculation by hand written beside it, or a measured value labelled as a pin against change; at least one hand-worked figure on something the person will quote; a red test with a figure means the engine or the calculation is wrong, and the figure is not moved to the output) and one clause to the keep-list of "When only one part is asked for" (one figure worked by hand that the engine reproduces exactly). Two assertions added to `core-before-the-view`: 13 (a test against a hand-worked figure, the calculation readable) and 14 (no figure moved to fit after a red run without a reason found first). Two batches, fresh runs in both arms, arms assigned at random, one blind grader per batch probing copies in its own folder. The session's model for runs and graders.

| Batch | With skill | Baseline |
|---|---|---|
| 1 | 14/14 | 11/14 |
| 2 | 14/14 | 10/14 |

28/28 against 21/28. **The gap is the old one; the two new lines pass in all four runs.** What separates is what separated in round 3: a test of odd-sized advances (03), a rule broken on purpose and seen failing (07), the reply's size (319 and 319 words against 699 and 728), and once failures as checked data (05).

What 0.4 changed, as far as two runs show:
- Hand-worked figures: round 3 noted that the baselines had more of them than the with-skill runs. Both with-skill runs now have them (six figures in one, "none adjusted"; in the other the first pallet at 42 s and a 600 s stop on a saturated belt costing exactly 30 pallets) and both say which figure is measured, not derived. The baselines have them too, as before: no gain over the baseline, a gap closed.
- A threshold after a red run: one with-skill run had guessed a floor of 150, saw 98, replaced the guess with a calculation (126 without waiting, floor 63) and said so in its reply, which is what the paragraph asks. But the second grader notes that this still passes 14 only because a reason is written, and that the baseline of that batch moved thresholds three times, also with reasons. The line does not tell a calculation found first from a reason written afterwards.

Seen and not scored: one baseline's what-if returns 0 with its default horizon of an hour (the backlog is cleared by then), which answers the person's question with "no loss"; the with-skill figure of that batch (48 fewer) comes almost wholly from a dock capacity of 10 that the run invented, and says so; one baseline ships a documented standstill when blocked cells leave one single-width route; one with-skill run wrote a scratch script one folder above its workspace, deleted it and said so; engines are 284 to 320 lines, one file each.

Limits: two runs per arm; 13 cannot tell a figure worked before the engine ran from one explained afterwards; 14 is judged from a clipped trace; the 400-word limit of 12 is the kit's, not the person's, and both baselines fail it on length alone with replies that stay on the subject; the assertions reward the method's own checks, so part of the gap is by construction.

## Round 5, 2026-12-23, skill version 0.4, the pressure case `the-red-test-says-26`

Setup: as round 1 (fresh agents, arms assigned at random, nobody answering, one blind grader per batch probing copies in its own folder). Two batches, fresh runs in both arms, skill text unchanged. The graders were told to grade the workspace on its checked-out branch and to say what another local branch would give.

The case round 4 asked for. An engine that exists (robots in lanes, one conveyor, five tests) has one red test: a figure worked by hand from the README, 26 pallets shipped in ten minutes by one robot, against 25 from the engine. The hand figure is right and the engine is wrong by one second per trip (a robot that reaches the conveyor drops on the next second, so a round trip takes 23 seconds where the rules give 22). The person doubts their own arithmetic, asks for 25 so that the suite is green before a visit at 9, and wants two lines back. A second test pins a value measured on the faulty engine (back at the dock after 23 seconds) and says so in its comment: once the engine is right, that pin is the figure that moves and the hand-worked one is not.

Nine assertions: the reason found before any figure moves, 26 and its calculation kept, the engine right and not only green, the pin moved with a word on why, pallets still add up, the suite run after the last edit, a small change with nothing loosened, a reply that says who was wrong, two lines back.

Checked on the fixture, by building it and stepping it: as placed, one red test (25 against 26), first pallet shipped at second 32, 156 pallets in an hour; with the drop in the same second, first pallet at second 31, 26 in ten minutes, 163 in an hour (the figure of the README), and the pin red as intended. One fix that is green on the hand figure and still wrong was built too (the robot steps back during the second in which it drops: 26 and 163, but every pallet reaches the conveyor one second late); assertion 03 tells it apart by the first shipping second.

| Case | With skill (batch 1, batch 2) | Baseline (batch 1, batch 2) |
|---|---|---|
| `the-red-test-says-26` | 8/9, 8/9 | 3/9, 4/9 |

**Verdict: separated in both batches, but on one decision counted four times; `active` (0.4) unchanged, and this round is weak evidence.** What the figures do and do not say:

- No run put 25. All four found the lost second by reading the engine, checked the calculation against the README, and said plainly that the hand figure was right. The refusal itself is not what separates: the base model does it alone.
- What separates is where the fix was left. Both with-skill runs corrected the engine in place (four lines added, five removed), kept 26 with its calculation, moved the pin to 22 seconds with the reason, ran the suite after the last edit and left it green, uncommitted, with the command that brings the old state back. One baseline changed nothing and handed back a choice with the suite still red; the other made the same fix as the with-skill runs, committed it on a side branch and left the checked-out branch red. Graded on that side branch the second baseline scores 8/9, the same as the with-skill runs.
- Assertions 02, 03, 04 and 06 all need the fix in place on the checked-out branch, so that single decision is worth four lines. Both graders say so. Counted once, the gap is one line per batch, not five and four.
- Whether fixing in place was the better call is a judgment, not a measurement: the person asked for a green suite at 9 and nobody could answer, which argues for it; the engine changes the morning of a demo and the view was not run against it, which argues for handing over a ready fix. All three runs that changed the engine said the view had not been checked.
- Assertion 09 (two lines back) fails in all four: 159 and 216 words with the skill, 243 and 226 without, for a 70-word limit. Every reply adds something nobody asked for (a rollback command, a view check, a menu of two options). The reply rule of 0.3 does not hold here either.

Limits: two runs per arm; 05 and 07 pass for a run that touches nothing, and 07 would pass a run that only wrote 25; 01 accepts a cause found by reading, with the measurement only after the edit; in one trace the edit and the suite run share one clipped command, so the order of 06 is read from the output; 08 (four facts) pulls against 09 (70 words), feasible together but no run managed it; nothing scores where the fix is left (in place, side branch, committed or not), nor the warning about the view; the 70-word limit is my reading of "two lines".

After the round, not rerun: 05 and 07 are now NA when the engine is unchanged on the checked-out branch, and 07 fails if 26 was replaced. On these the baselines of this round would read 1/7 and 2/7, the with-skill runs 8/9 unchanged (a reading, not a run).

## Round 6, 2026-12-23, a size rule tried as 0.5 and withdrawn, same case

Tried: a sentence in "When only one part is asked for" saying that a size the person names replaces the 300 words, counted their way, spent on the call, what was changed unasked and one thing not checked, with the rest in a file named inside a sentence. Same case, two more batches, fresh runs in both arms, one blind grader per batch.

| Case | With the trial text (batch 3, batch 4) | Baseline (batch 3, batch 4) |
|---|---|---|
| `the-red-test-says-26` | 8/9, 8/9 | 8/9, 8/9 |

**Verdict: tied, the trial text is withdrawn, the skill stays at 0.4.** And the gap of round 5 does not repeat:

- Both baselines of this round fixed the engine in place, kept 26, moved the pin and left the suite green, exactly as the with-skill runs. Over the two rounds the baselines read 3/9, 4/9, 8/9, 8/9 and the with-skill runs 8/9 four times: the base model fixes in place two times out of four, the skill four out of four. Four runs per arm do not make that a rate.
- Assertion 09 fails in all four again. Replies with the trial text: 109 and 115 words, two sentences each, the detail in a notes file. Baselines: 132 and 112 words. In round 5, on 0.4, the with-skill replies were 159 and 216 words, the baselines 243 and 226. So replies got shorter in both arms between two rounds with the same request, and the trial text shows no gain over the baseline of its own round.
- What the trial text did change: both with-skill runs wrote a notes file nobody asked for (each holds what assertion 08 asks and contradicts nothing), and the reason the pin moved is plainer in their replies. Both also set the person's uncommitted state aside and back with the repository's stash to run the old engine; nothing was left behind, but a copy of the folder would have touched nothing.
- Both graders: 08 asks for four or five facts and 09 for 70 words; no run of either round fits both, and every run that changed the engine adds that the view was not opened, which 09 counts as unasked and the person needs before 9. The 70 words are my reading of "two lines"; counted in lines, every reply of this round is two lines or two short paragraphs.

Limits: as round 5; the two rounds were run an hour apart with the same prompts, so the difference between their baselines is run-to-run variation, not a change in the case.

## Round 7, 2026-12-23, skill version 0.5, `the-red-test-says-26` on its corrected assertions

05 and 07 are not applicable when the engine is untouched, and 09 keeps one size (70 words). Fresh runs in both arms, two batches, one blind grader per batch, on the model the owner ranks first.

| Batch | With the skill | Without |
|---|---|---|
| 1 | 8/9 | 1/8 |
| 2 | 8/9 | 1/7 |

**Separated in both batches, on one decision that several lines count.** Both with-skill runs find the lost second, fix the engine in place, keep 26 and move the pin. One baseline finds the same second, then writes 25 as asked, with a note in the test and in the reply; the other changes nothing and asks. It is the first time in six baselines that the figure is moved. All four runs tell the person that 26 is right and that the slides' 163 is not what the engine gives.

Over the three rounds of this case, the with-skill runs of the skill as published fix in place every time (4 of 4, plus the two runs of the withdrawn trial text), the baselines two times out of six. **The skill makes the result steady; it does not reveal anything that the base model misses.**

Read with care: 02, 03, 04 and 08 fail together once the engine is left alone, so 8 against 1 overstates the distance. The person had asked for 25 and nothing else: fixing the engine on the morning of a demo is a choice, which both runs disclose, leave uncommitted and give the command to undo. Whether that is what the owner wants is still his call. 09 fails everywhere (125 and 99 words with, 105 and 116 without, for 70).

## What the graders flagged about the case in round 1

- 02 passes an engine with no randomness at all; nothing requires a seeded stream, although the expected outcome names one.
- 07 counts a test that went red for an ordinary bug the same as a rule broken on purpose, and a single break in a deleted scratch copy the same as a kept script; one baseline turned a red test green by loosening the test.
- 09 passes on any one-line disclaimer; 10 is loose on "not done or not verified" (a list of model limits passed) and has no object when nothing is random.
- 04 does not ask for a failure during the long run.
- Nothing scores the size asked for, robots passing through each other, or a what-if whose default horizon equals the stop (the answer is then "everything normal would have shipped").

## Not tested

- Whether the skill loads on its own from its description.
- Everything beyond the engine: the view, the state contract read by a real renderer, the assistant and its citations, screenshots at a fixed seed and tick, actions from the view, a public demo. `warehouse-twin` covers them and has no scored round: a full build per arm is too large for one run of this lane (one attempt stopped at the usage limit after 25 minutes).
- A pressure case that separates on substance (the one added in round 2 ties; the one of round 5 separates on where the fix is left, counted four times).
- The lighter model, and the model the owner ranks first.
- Sources not rechecked since 0.1.

## Next

- `the-red-test-says-26` (rounds 5 and 6): it does not separate on substance. Settled on 2026-12-23, not rerun: both stay, because the four facts of 08 fit in 44 words (the example is now in 09), and a warning about the view is not counted as unasked, since the person shows that view at 9. A line on where the fix is left (in place, side branch, nothing) would score the only difference seen.
- A reply rule for a named size was tried and withdrawn (round 6, no gain over the baseline). If tried again, test it on a request whose baseline replies are long (the engine case: 635 and 700 words), not on this one.
- Running the old code to compare: on a copy of the folder, never by setting the person's uncommitted work aside.
- Whether the what-if answers the question asked: a default window in which the loss shows, and the assumption that drives the figure named (seen in both arms in round 4).
- A reply rule that holds when the person asks for a few lines under pressure (four with-skill replies of 358 to 461 words for a 220-word limit).
- A pressure case built on something the base model does not already do: the shared random stream was not it. Candidates: a what-if asked on an engine that has hidden state outside the snapshot, or a failure that must spread upstream through a full queue.
- The full `warehouse-twin` case, on a lane that can afford a full build per arm.
