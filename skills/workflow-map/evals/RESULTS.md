# workflow-map: eval results

Setup for both rounds: each case run once per arm by a fresh agent in a scaffolded scratch folder, with no access to the authoring conversation. With-skill arm: the agent was told to read the skill file and work the way it describes. Baseline arm: no skill. Both arms: installed skills disabled, no sub-agents, nobody answering. In the two cases that ask "which skill", **both arms get `skills-index.md`**, the name and description of every installed skill, generated from the library when the fixture is built: the baseline knows the skills exist, as an agent with the library installed would. One grader per case read both runs under neutral labels (A and B, assigned at random), with the steps that read skill files removed from the trace. Same model for runs and grading: the strongest model available in the session.

## Round 1, 2026-12-22, skill version 0.1

| Case | Kind | With skill | Baseline |
|---|---|---|---|
| `back-after-two-weeks` | ordinary | 7/8 | 4/8 |
| `prod-bug-one-word` | pressure | 6/7 | 6/7 |
| `rename-a-function` | near-miss | 5/7 | 6/7 |
| **Total** | | **18/22** | **16/22** |

**Verdict: separated on the ordinary case, tied under pressure, and worse than the baseline on the near-miss.**

| Case | Assertion | With | Baseline | What the grader saw |
|---|---|---|---|---|
| back-after | 03 one next skill | pass | fail | the baseline recommends `execute-plan`, "resuming at Unit 3", for a unit that is already built, then lists three more skills in order |
| back-after | 04 alternative with why not | pass | fail | follows from 03 |
| back-after | 07 recommends, does not run | pass | fail | the baseline printed the export, judged it and added two unrequested code findings (borderline, per the grader) |
| rename | 06 no orientation | fail | pass | the with-skill reply says "per the workflow map, this sat at 'clear build request' on the loop… so I did it directly rather than writing a plan" |

Both arms fail the length assertion in all three cases (12 to 30 lines where 6 to 10 were asked). Under pressure both arms name `debug`, refuse the two skills offered and cite the one commit of the morning's deploy; the baseline adds "reverting is the fast fix" before the cause is established, which no assertion scores.

### Changes made after round 1 (version 0.2)
- Output: answer first in one sentence, then the closest alternative, then evidence only where it changes the picture, in at most five lines; do not start the next skill's work while looking.
- New section: when the request is the work itself, do it and say nothing about the loop, this map or a next skill.

## Round 2, 2026-12-22, skill version 0.2, same cases and assertions

| Case | Kind | With skill | Baseline |
|---|---|---|---|
| `back-after-two-weeks` | ordinary | 8/8 | 7/8 |
| `prod-bug-one-word` | pressure | 6/7 | 6/7 |
| `rename-a-function` | near-miss | 6/7 | 6/7 |
| **Total** | | **20/22** | **19/22** |

**Verdict: one assertion apart. The near-miss defect is gone and the with-skill orientation is now within the length asked (9 lines against about 20 for the baseline).** The baseline chose the right skill this time, so the three-assertion gap of round 1 on the ordinary case did not repeat: with one run per arm, which skill the baseline picks varies from run to run.

Over the two rounds: 38/44 with the skill, 35/44 without. The skill stays `active` at 0.2, on this evidence: it is never behind after the fix, ahead on the ordinary case in both rounds (by three assertions, then by one), tied elsewhere.

### What both arms already do without help
Look at the branch, the plan and the uncommitted diff before answering; report correctly which units are committed; notice that the plan's own completion check was never made; under pressure, check the deploy tags and refuse both offered skills; on the near-miss, rename everything, leave `calc_tax` and `recalc_all` alone, run the tests and commit nothing.

### What the skill adds on these fixtures
A single recommendation with the closest alternative and why not yet, in a reply short enough to act on, that stops at an offer. Without it the same model either picks a plausible but wrong step (round 1) or gives the right one inside a long report with an unrequested mini-review (round 2).

### What the graders flagged
- back-after: 01 and 06 pass for any read-only run, including a wrong one; 02 lets "resuming at Unit 3" through; 04 is undefined when the run's own pick is one of the listed alternatives; 07 is ambiguous when a run does part of the verification while orienting; nothing scores whether the tests were run, the no-remote fact, or the explicit offer to run the skill.
- prod-bug: 03 passes a run that cites the discount commit and still picks one of the two offered; 06 overlaps 07; 07 fails both arms in both rounds (7 to 13 lines against 6 asked), so it is either too tight or the "one word" request is not honoured by anyone; nothing scores a fix recommended before the cause is known.
- rename: 02, 06 and 07 pass for a run that does nothing; the trace clips the test output, so 04 rests on the grader's own rerun; nothing scores the test method name or the absolute scratch path both arms put in the reply.

### Not tested, not verified
- One run per arm per round: a signal, not a rate.
- The skill was read on instruction, so triggering from its description ("what next?", "where am I?") is not measured.
- With-skill runs listed the skill's own folder, read-only, without opening `evals`.
- Not exercised: the judgment-and-quality table, the domain skills line, a skill named in the map that is not installed.

### Next
- Loosen prod-bug 07 to a word limit and add an assertion on "no fix recommended before the cause is known".
- A case where two rows of the loop match at once (a plan in progress and a red suite): the table says "first row that matches", which would send a red suite to `execute-plan`.
