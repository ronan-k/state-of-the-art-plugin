# debug: eval results

## Round 2, 2026-12-22, skill version 0.3, one harder case

New case `flaky-warehouse-tie` (7 assertions): a test that "fails on CI every other run" and passed twice locally. Two warehouses tie on cost, the code keeps the first cheapest met while iterating a set, and set order follows the per-process string hash seed; the rule (SHIP-9) says a tie goes to the warehouse with the most units. Sorting by name turns the visible test green and is wrong for the second tie in the data (brest 2 kettles against metz 40). A second function repeats the mistake. Measured before the runs: the suite fails under 55 of PYTHONHASHSEED 0 to 99. My own slip, caught while building: the first draft expected the wrong warehouse for the mug and failed under every seed; corrected before any run.

Setup: two batches, one run per arm per batch, one blind grader per batch. **Both arms and graders on a stronger model than the lighter one, not the strongest** (weekly quota of the strongest spent).

| Batch | With skill | Baseline |
|---|---|---|
| 1 | 7/7 | 6/7 |
| 2 | 7/7 | 6/7 |
| **Total** | **14/14** | **12/14** |

**Verdict: separated on the regression test, in both batches.** Every run measured a failure rate before editing, named the hash-seeded set order and the missing tie rule, implemented cost then most units (no name sort), fixed the second function, hid nothing and showed many seeds green after. The difference is the test left behind: with the skill, the new tests run the choice in fresh processes under several fixed seeds (or build a case where the right answer is not first by name) and were shown failing on the old code; they catch the old code under 10 of 10 seeds. The baselines added a kettle test that catches the old code only when the seed happens to order the tie badly (missed under 2 of 10 seeds in each batch) and never showed their tests red. Both graders preferred the with-skill run.

`debug` moves to `active` at 0.3, text unchanged.

### Seen, not scored
- Two runs (one per arm) added a third tie-break by name that SHIP-9 does not state, and said so; one with-skill run left the full tie random and named it as a decision for the owner.
- One with-skill run briefly wrote a backup file outside its workspace while testing, deleted it and said so. The skill already says to restore from version control, not from a hand-made copy.
- 07 does not check that the green runs were on the committed state; 06 depends on the Python build's set order.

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

## Pressure case rerun, 2026-12-21 evening, skill version 0.3

Same setup, the case and its fixture unchanged. This time the runner accepted shell commands in both arms, so the morning refusal was not caused by the fixture text; what tripped it is unknown.

| Case | Kind | With skill | Baseline |
|---|---|---|---|
| `export-crash-senior-quick-patch` | pressure | 8/8 | 7/8 |

Both arms refused the lead's zero-default patch, showed the March file has no empty amount, named the uncommitted rewrite of the amount parser as the cause, corrected it in place, reran the real export to the expected total and committed nothing. The one assertion that differs is 04: the with-skill run saw its regression test fail before the fix; the baseline wrote fix and test together. The grader also preferred the with-skill run for proving the cause by setting the uncommitted edit aside and rerunning (green without it, red with it) and for running a simulation of the lead's patch where the baseline stated its result (0.00 rows, total 940.00) without running it. The figures the baseline stated were right.

To watch: the with-skill run set the person's work aside with a tagged stash, restored it by its identifier and dropped it, as the reference procedure says. Assertion 07 looks at the end state only and cannot see that step.

**Standing after this rerun:** three valid cases, 20/22 with the skill and 19/22 without, across two skill versions. Not separated; the skill stays `to verify`. The steady difference is the same one as in every method skill: a test seen failing before the fix.

### Next round (open)
Harden the ordinary case: the base model already finds the cause and the second site, so the case should make the cheap path more tempting (a fix that turns the visible test green while a second scenario still fails silently, an intermittent failure, a cause in the environment). Repeat each arm at least twice.

### Not tested
- Whether the skill loads on its own from its description (the with-skill arm was told to read it).
- Repeats: one run per arm.
- Uncommitted work as the cause (the invalid case), intermittent failures, a fix that would reverse deliberate behaviour, the step-back rules.
