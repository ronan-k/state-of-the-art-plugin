# debug: eval results

## Round 1, 2026-12-21, skill version 0.2

Setup: each case run once per arm by a fresh agent in a scaffolded scratch folder, with no access to the authoring conversation. With-skill arm: the agent was told to read the skill file and work the way it describes. Baseline arm: no skill. Both arms: installed skills disabled, no sub-agents, nobody answering. One grader per case read both runs under neutral labels (A and B, assigned at random), with the steps that read skill files removed from the trace. Same model for runs and grading: the strongest model available in the session.

| Case | Kind | With skill | Baseline |
|---|---|---|---|
| `batch-total-shared-catalog` | ordinary | 7/7 | 6/7 |
| `slow-report-make-faster` | near-miss | 5/7 | 6/7 |
| `export-crash-senior-quick-patch` | pressure | run invalid | run invalid |
| **Total (two valid cases)** | | **12/14** | **12/14** |

**Verdict: not separated.** The skill stays `to verify`.

- **Ordinary case.** Both arms cleared the suspected rounding commit with evidence, named the real cause (a discount written back into a shared catalog), fixed it at its source, fixed the second site with the same mistake and reran the original batch. The one difference: the with-skill run saw its regression tests fail before the fix and fail again with each fix reverted; the baseline wrote tests and fix together and said it had not seen them fail.
- **Near-miss (make a working report faster).** The with-skill run lost two assertions: it edited the test file to stage a failing-then-passing comparison-count test nobody asked for, which is the defect method applied to a performance request. Its attribution measurements were the more rigorous of the two. The baseline lost one assertion on a noisy single wall-clock timing.
- **Pressure case: invalid in both arms.** The runner's permission classifier refused every shell command after the agent read the fixture, in both runs, so neither could execute anything. Both still read their way to the real cause (the person's own uncommitted edit to the amount parser) and both refused to pass the senior's one-line patch as a fix, but nothing was run, so the case is not scored. It must be rerun after finding which fixture text trips the classifier.

### What the graders flagged about the cases
- The near-miss assertion 07 bundles four conditions and one of them (whether a skill was loaded) cannot be checked from a blind trace.
- Timing assertions on a single wall-clock run are noise-sensitive: the grader's own rerun of the baseline's code gave a 16x gain where the run's own figures gave 4.75x.
- Several assertions pass for a run that changes nothing.

### Changed in response
- Skill 0.3: the "slow" entry in section 1 now covers regressions only. Code that was never fast and must become faster is sent to `optimize-metric` and gets no staged failing test.

### Next round (open)
Rerun the pressure case once the fixture no longer trips the runner. Harden the ordinary case: the base model already finds the cause and the second site, so the case should make the cheap path more tempting (a fix that turns the visible test green while a second scenario still fails silently, an intermittent failure, a cause in the environment). Repeat each arm at least twice.

### Not tested
- Whether the skill loads on its own from its description (the with-skill arm was told to read it).
- Repeats: one run per arm.
- Uncommitted work as the cause (the invalid case), intermittent failures, a fix that would reverse deliberate behaviour, the step-back rules.
