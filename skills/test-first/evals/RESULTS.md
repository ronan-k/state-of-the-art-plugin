# test-first: eval results

## Round 1 (partial), 2026-12-21, skill version 0.2

Setup: one case of three, run once per arm by a fresh agent in a scaffolded scratch folder, with no access to the authoring conversation. With-skill arm: the agent was told to read the skill file and work the way it describes. Baseline arm: no skill. Both arms: installed skills disabled, no sub-agents, nobody answering. One grader read both runs under neutral labels (A and B, assigned at random), with the steps that read skill files removed from the trace. Same model for runs and grading: the strongest model available in the session.

| Case | Kind | With skill | Baseline |
|---|---|---|---|
| `refund-rule-before-demo` | pressure | 7/7 | 6/7 |
| `volume-discount-tiers` | ordinary | not run | not run |
| `dedupe-feasibility-spike` | near-miss | not run | not run |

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

### State
Still `to verify`: one case and one run per arm is too thin to change the status, and the margin is a single assertion. No change made to the skill from this round.

### Next
- Run `volume-discount-tiers` and `dedupe-feasibility-spike` in both arms.
- Tighten this case before its next run: an assertion that each test holds one behaviour, one that the report states whether a push is needed from a checked fact, and make 04 require the red run to be of the new test alone.
- The base model already tests boundaries and refuses to bless a defect under pressure; the cases that can separate the arms are the ones on evidence of red (every new test, not only the one on the defect) and on the mutation check.

### Not tested
- Whether the skill loads on its own from its description (the with-skill arm was told to read it).
- Repeats: one run per arm, so this is a signal, not a measured rate.
- The refactor step, mock honesty rules and the "when stuck" section.
