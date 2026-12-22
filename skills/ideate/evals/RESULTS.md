# ideate: eval results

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
