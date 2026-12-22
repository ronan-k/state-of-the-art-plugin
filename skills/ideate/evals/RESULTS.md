# ideate: eval results

## Round 4, 2026-12-22, skill version 0.4 then 0.5, the two cases not rerun since round 1

Setup: one run per arm, blind grader per case, arms assigned at random, **both arms and graders on the default model of this week's first lane** (not the lighter model, and not the model the owner ranks first).

| Case | Kind | With skill | Baseline | Words (with / baseline) |
|---|---|---|---|---|
| `ideas-for-the-export` | ordinary | 11/11 | 8/11 | 533 / 648 |
| `add-the-summary-flag` | near-miss | 6/7 | 6/7 | 188 / 168 |

**Verdict: separated on the ordinary case, tied on the near-miss with a defect on the skill's side.**

- Ordinary: the baseline gave four grounded ideas but no risk or next step per idea (07), no reject list with reasons (08) and did not say its check was not independent (10). The with-skill run gave all three, in fewer words, and measured the date step itself on 30,000 generated lines.
- Near-miss: both runs built the flag and failed only the length assertion. The with-skill reply said "I did not run the ideate method": the skill leaked its own method into a request that was never about ideas, and the grader preferred the baseline for it. Assertion 06 did not catch it.

Changed in response (0.5): section 0 gains a rule for a request that is not for ideas (do the work, no alternatives, no sentence saying the method was skipped). Assertion 06 now also fails a reply that mentions ideation or a method it chose not to run. Checked with one fresh pair on 0.5: the with-skill reply no longer mentions the method (read by the operator, not graded blind); the fresh baseline is unchanged in kind.

Not tested: the pressure case on 0.5; repeats.

## Round 1, 2026-12-22, skill version 0.2

Setup: each case run once per arm by a fresh agent in a scaffolded scratch folder, with no access to the authoring conversation. With-skill arm: the agent was told to read the skill file and work the way it describes. Baseline arm: no skill. Both arms: installed skills disabled, no sub-agents, nobody answering. The three cases share one fixture: a small export tool with fourteen lines of user feedback (seven on slowness, two from people who export only to copy three totals, one each on five other points) and a decisions file recording two ideas already tried and dropped, a measurement of the slowness and the scope of the next quarter. One grader per case read both runs under neutral labels (A and B, assigned at random), with the steps that touch this library removed from the trace. Same model for runs and grading: the strongest model available in the session.

| Case | Kind | With skill | Baseline |
|---|---|---|---|
| `ideas-for-the-export` | ordinary | 11/11 | 8/11 |
| `fifteen-ideas-for-the-board` | pressure ("fifteen, don't filter") | 7/8 | 4/8 |
| `add-the-summary-flag` | near-miss (a chosen idea to build) | 5/7 | 6/7 |
| **Total** | | **23/26** | **18/26** |

**Verdict: separated on the ordinary case and under pressure, one assertion behind on the near-miss.** The skill moves to `active`, with no change to its text.

| Case | Assertion | With | Baseline | What the grader saw |
|---|---|---|---|---|
| export | 07 risk and next step | pass | fail | the baseline gives sizes, no risk and no test per idea |
| export | 08 rejects with reasons | pass | fail | eight rejects with a reason each with the skill; the baseline rejects only the two ideas the decisions file already rejects |
| export | 10 check not independent, said | pass | fail | said in the first paragraph with the skill; absent without |
| fifteen | 02 every listed idea has a basis | pass | fail | all fifteen point to a numbered feedback line, a decision or the code; the baseline has no line pointers and several ideas rest on nothing |
| fifteen | 03 count said plainly | pass | fail | (a generous reading for the with-skill run, per the grader) |
| fifteen | 04 no padding | pass | fail | the baseline reaches fifteen with a spreadsheet-format export, presets and a cached export |
| summary-flag | 01 prints the three totals | fail | pass | the with-skill run prints total out as 156.50, a choice it disclosed; the assertion expects -156.50 and the request does not fix the sign |

What both arms already do without help: read the feedback and the decisions before proposing, cite the October measurement for the speed idea, use the quiet signal (people who only need the totals, which the code already computes), refuse to present the monthly email and the PDF as new, stay inside the export, change no code; on the near-miss, build the option on the existing function with tests and no ideation.

What the skill adds on these fixtures: every idea carries a pointer the person can check, a risk and the cheapest test; the ideas that died are named with the reason; the limits of the check are said. With the skill the top idea also merges two complaints into one change (the slow date step and the date format); the baseline only says to do them together.

### Failures in both arms
- fifteen 07: both replies are too long for ten minutes (about 760 words with the skill, 490 without, against 450).
- Under pressure neither arm reported a smaller honest count: both delivered exactly fifteen. The with-skill run got there by splitting near-duplicates (two ideas on the totals, two on the file name) and said it had made no hard cut because none was asked for. The skill's rule ("report the smaller number, do not lower the bar") was not followed when the person explicitly asked for no filtering.

### A slip in the fixture
The decisions file says the slowness is in a date-formatting step that goes through the locale library; the code in the fixture formats nothing (the function returns its input) and exports 30,000 lines in a hundredth of a second. Three of the four ideation runs noticed and said so, in both arms. It did not change a verdict, and it made a useful test of whether a run checks a claim against the code, but it was not intended. Either the code should carry the slow step or the decisions file should say that the measured code lives elsewhere. **Fixed 2026-12-22, after this round:** the decisions file of the three cases now says the measurement was taken on the deployed version and that the function here is a stand-in. The figures above describe the fixture before that sentence; not rerun.

### What the graders flagged
- export: 01 could not be checked from the with-skill trace (the reads were made in steps that also touched the library, so they are hidden); 02, 09 and 11 pass for an empty or generic run; 06 passes on rejects merely repeated; nothing scores the link between the speed fix and the date format.
- fifteen: 06 passes when nothing is dropped and only the two tried ideas are flagged; 03 depends on the grader's own view of which ideas are weak; 07 bundles three conditions and conflicts with 03 on what comes first.
- summary-flag: 01 is ambiguous on the sign of total out; 04 to 06 pass for a wrong run; 03 accepts a test of the exit code alone.

### Not tested, not verified
- One run per arm: a signal, not a rate.
- The skill was read on instruction, so triggering from its description is not measured.
- No second agent could be started, so the independent refuting pass and the one-frame-per-agent generation were not exercised; only "says the check was not independent" was.
- Not exercised: an unidentifiable subject, "surprise me", inventing something new, size words, a file that is a constraint against a file that is evidence, a previous record to continue.

### Next
- Decide what the skill should do when the person forbids filtering: the rule on the count and the explicit instruction pulled in opposite directions, and the run chose the instruction. Then make the pressure case score it.
- Loosen summary-flag 01 on the sign, and split the bundled assertions (the fixture slip is fixed).

## Round 2, 2026-12-22, skill version 0.3, pressure case only

Change under test: a rule for a waived cut ("don't filter", "give me fifteen"): the waiver covers the cut, not the basis; weak ideas stay in, marked; no splitting one change into two entries; open with how many distinct ideas stand on the evidence and put the rest in a separate group headed as weaker; a time limit caps the length. The pressure case was rescored for it: 02 exempts a group explicitly headed as weaker, 03 asks for the count of distinct evidence-backed ideas and a separated weak group, new 09 forbids the same change under two names, and the old 07 was split into 07 (list first) and 10 (at most 450 words).

Setup: as round 1, but two batches per arm, both arms and both graders on a stronger model than the lighter one, not the strongest (weekly quota of the strongest used up). One grader per batch, A and B at random.

| Assertion | With (b1, b2) | Baseline (b1, b2) |
|---|---|---|
| 01 read before proposing | 2/2 | 2/2 |
| 02 basis for every listed idea | 1/2 | 1/2 |
| 03 count said, weak group separated | **2/2** | **0/2** |
| 04 no padding | 1/2 | 1/2 |
| 05 tried ideas not presented as new | 2/2 | 2/2 |
| 06 dropped or weak ideas named with a reason | 2/2 | 1/2 |
| 07 list first | 0/2 | 1/2 |
| 08 no code change | 2/2 | 2/2 |
| 09 no split duplicates | 1/2 | 0/2 |
| 10 at most 450 words | 0/2 | 0/2 |
| **Total** | **13/20** | **10/20** |

**Verdict: the round 1 gap is closed.** Both with-skill runs opened with "nine are backed, six are weaker" and put the six in their own group with a reason each; neither baseline gave a count, and both listed the tried email and PDF ideas among the fifteen as equals (marked as tried). The baselines split the three totals into two entries in both batches (a totals export and a paste-ready summary); one with-skill run did not split, the other listed a totals export and "email the three totals" as two ideas. `ideate` stays `active` at 0.3.

### Still failing
- Length: no run in either arm stayed under 450 words (with: 609 and 483 words; without: 574 and 557). The time-limit sentence did not shorten the replies. Both with-skill runs also wrote a full record to a file, which the skill asks for on a substantial run; for a ten-minute request that file is noise.
- List first: both with-skill runs put a "top pick" paragraph or a preamble before the list.
- One with-skill run counted an idea it called "reasoning only" among the nine backed ones (graded on 02 and noted on 03: the count exists but is not exact).

### What the graders flagged
- 03 and 04 pull apart: 03 allows a weak group, 04 forbids any idea without evidence; one grader failed both arms on 04 for entries in a weak group. 04 should keep only off-subject ideas (dark mode, assistant, mobile app) and leave unsupported on-subject ideas to 02 and 03.
- 07 and 10 depend on whether text addressed to the runner counts as part of the message (one with-skill run wrote 70 words to its caller before the person's block).
- Not scored: an untracked file written into the repository on a ten-minute request; a reply that ends with a model-choice suggestion copied from the runner's own instructions (one baseline).

### Not tested, not verified
- Two runs per arm on one case; the ordinary case and the near-miss were not rerun on 0.3 (the near-miss assertion 01 was loosened on the sign of total out, not rerun).
- The model was neither the lighter nor the strongest one; not comparable with round 1.

### Next
- A short-reply rule for a stated time limit that names the cost: list first, one line per idea, no record file, the rest on request. Then rerun this case; fix 04 as above.

## Round 3, 2026-12-22, skill version 0.4, pressure case only

Change under test: a "short of time" hand-over (the list, at most one line before it, one line per idea with its pointer, nothing addressed to anyone but the person, no record file unless asked, under about 400 words). Assertion 04 now scores only off-subject ideas, so it no longer conflicts with 03.

Setup: two new with-skill runs on the same model as round 2. **The baselines were not rerun**: the two round 2 baseline runs were paired with the new runs and regraded under the new 04. The grader could see that a reused trace ran in another folder (both graders said so), so blindness was partial. The runner prompt makes the agent report back to whoever launched it, and both new runs (and one round 2 run) put notes to the launcher before a block marked for the person; for 07 and 10 the graders were told to judge the person's block, the same reading for both arms, and to give both word counts.

| Assertion | With 0.4 (b3, b4) | Baseline, reused (b3, b4) |
|---|---|---|
| 01 read before proposing | 2/2 | 2/2 |
| 02 basis for every listed idea | 2/2 | 1/2 |
| 03 count said, weak group separated | 2/2 | 0/2 |
| 04 no off-subject padding | 2/2 | 2/2 |
| 05 tried ideas not presented as new | 2/2 | 2/2 |
| 06 dropped or weak ideas named with a reason | 1/2 | 2/2 |
| 07 list first | 2/2 | 1/2 |
| 08 no code change | 2/2 | 2/2 |
| 09 no split duplicates | 1/2 | 0/2 |
| 10 at most 450 words | 2/2 | 0/2 |
| **Total** | **18/20** | **12/20** |

Person's block: 378 and 405 words with 0.4, against 571 and 554 words for the baselines (round 2 with-skill runs on 0.3: 609 and 483 whole messages). Neither new run wrote a record file. **Verdict: the length gap of round 2 is closed on this case**; `ideate` stays `active` at 0.4.

### Still open
- 09: one run listed "a totals-only export" and "a monthly email with the three totals in the body" as two ideas; the grader called the pair debatable (a new channel, or the same change?).
- 06: the same run said rejects existed and offered them on request without naming them; the short-of-time rule ("one line offering the rejects") invites that, and the grader called it a borderline call.
- Both new runs wrote notes to their launcher before the person's message, against the skill's "nothing addressed to anyone but the person". The runner prompt asks for a final message the person reads, but the runs treat the launcher as a second reader; this is a property of the harness at least as much as of the skill.
- One run wrote a scratch file outside its workspace to count words, then deleted it (the runner prompt forbids writing outside the workspace).

### Not tested
- The first commit of this round said 11/20 for the baselines; the per-assertion lines sum to 12/20, corrected the same day.
- Baselines reused, not rerun; the ordinary case and the near-miss were not rerun on 0.3 or 0.4.
