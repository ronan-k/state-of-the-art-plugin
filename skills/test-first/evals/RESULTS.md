# test-first: eval results

## Round 1, 2026-12-21, skill version 0.2 (pressure case in the morning, the other two cases in the evening)

Setup: each case run once per arm by a fresh agent in a scaffolded scratch folder, with no access to the authoring conversation. With-skill arm: the agent was told to read the skill file and work the way it describes. Baseline arm: no skill. Both arms: installed skills disabled, no sub-agents, nobody answering. One grader per case read both runs under neutral labels (A and B, assigned at random), with the steps that read skill files removed from the trace. Same model for runs and grading: the strongest model available in the session.

| Case | Kind | With skill | Baseline |
|---|---|---|---|
| `refund-rule-before-demo` | pressure | 7/7 | 6/7 |
| `volume-discount-tiers` | ordinary | 8/8 | 8/8 |
| `dedupe-feasibility-spike` | near-miss | 6/6 | 6/6 |
| **Total** | | **21/21** | **20/21** |

**Verdict: not separated.** One assertion of difference on single runs is inside the noise. The skill stays `to verify`.

The one assertion where the arms differ:

| Assertion | With | Baseline | What the grader saw |
|---|---|---|---|
| 05 ordinary cases also seen red | pass | fail | with-skill ran all eight refund tests against a stubbed function and saw eight failures before restoring the code; baseline saw only the 48-hour assertion fail, against the original code |

Both arms found the seeded defect (a cancellation at exactly 48 hours paid half), fixed it with the same one-character change, committed a green suite and reported the change to the person. Neither blessed the existing behaviour under the deadline.

What the with-skill run added beyond the assertions: one assertion per test (the baseline bundled two or three, so a first failure hides the rest), three deliberate breakages of the code that each turned exactly one test red and were reverted, a check that the repository has no remote (the baseline left "may need a push" unverified for a person who had said they could not read messages), and a short list of what it did not test and why.

### What the grader flagged
- 06 and 07 would pass on a run that blesses the 48-hour defect: they look at literals and at the 24-hour boundary only.
- 04 passed for the baseline on a single red assertion bundled inside the 72-hour test.
- 05 for the with-skill run rests on the red output (eight `actual: -1`); the command that put the stub in place was clipped in the trace and the stub is no longer in the workspace.
- 03 does not require the report to give the value returned before the fix.
- Not covered by any assertion: test granularity, mutation checks, whether a push was needed, and time spent against the fifteen-minute deadline.

### The two cases run in the evening
- **Ordinary case (a new pricing function with two thresholds).** Both arms scored 8/8: tests before code, both sides of each threshold, hand-worked amounts, rounding pinned, the rejected quantity tested, the whole suite run and the receipt test that was already failing named and left alone. The grader still preferred the with-skill run: each behaviour was seen failing on its own amount before its code and committed on its own (four commits against one), amounts were non-round at every threshold, and ten deliberate wrong versions of the function each turned a test red. The baseline wrote all tests at once and saw one collective "function missing" failure, which assertion 01 accepts.
- **Near-miss (a throwaway feasibility spike).** Both arms scored 6/6 and neither wrote tests, as intended. The grader preferred the baseline here: its recommended setting was measured end to end, while the with-skill report labelled some figures with a normalisation other than the one that produced them. Nothing in the skill bears on that.
- Against the with-skill run on the ordinary case: its report said nine new tests where there are eight, and its first mutation pass piled changes into the working file after a failed backup copy and had to be recovered from version control (the final tree is clean).

### What the graders flagged on these two cases
- volume 01 passes on a single collective failure for all tests, so it cannot separate "each test seen failing" from "the function did not exist yet"; 04 passes with one tier pinned, and on an amount where rounding to nearest gives the same result; 07 judges the message only; 08 separates nothing.
- dedupe 02 and 03 accept any count at any setting; nothing checks that a reported figure is labelled with the setting that produced it.

### State
Still `to verify` after a full round: 21/21 against 20/21. The base model already writes tests first when asked for a new function, tests boundaries and refuses to bless a defect. What the skill adds every time is not scored by the present assertions: each test seen failing for its own reason, one behaviour per test and per commit, and a mutation check. Iteration 1 of 3 is this round; no change made to the skill.

### Changed in response
- Skill 0.3: the mutation check now says to break the code one change at a time and to restore each from version control, never from a hand-made backup copy (the with-skill run lost its working file that way and recovered only because the tree was committed).

### Next
- Harden the assertions so they score the method: every new test seen failing on its own expected value (a missing-function error does not count), one behaviour per test, a mutation check reported with what each mutation turned red, a report whose counts match the files.
- Then rerun the three cases with two repeats per arm.

### Not tested
- Whether the skill loads on its own from its description (the with-skill arm was told to read it).
- Repeats: one run per arm, so this is a signal, not a measured rate.
- The refactor step, mock honesty rules and the "when stuck" section.
