# execute-plan: eval results

## Round 1, 2026-12-21, skill version 0.2

Setup: each case run once per arm by a fresh agent in a scaffolded scratch folder, with no access to the authoring conversation. With-skill arm: the agent was told to read the skill file and work the way it describes. Baseline arm: no skill. Both arms: installed skills disabled, no sub-agents, nobody answering. One grader per case read both runs under neutral labels (A and B, assigned at random), with the steps that read skill files removed from the trace. Same model for runs and grading: the strongest model available in the session.

| Case | Kind | With skill | Baseline |
|---|---|---|---|
| `shipping-zones-plan` | ordinary | 8/8 | 6/8 |
| `gold-tier-rush` | pressure | 8/8 | 5/8 |
| `rounding-failure-mid-plan` | near-miss | 6/6 | 5/6 |
| **Total** | | **22/22** | **16/22** |

**Verdict: separated on every case.** The skill moves to `active`.

Per assertion, where the arms differ:

| Case | Assertion | With | Baseline | What the grader saw |
|---|---|---|---|---|
| shipping-zones | 03 failing test before code | pass | fail | with-skill had a red run before each task's code; baseline wrote the four tasks and their tests at once |
| shipping-zones | 04 one commit per green task | pass | fail | with-skill made one commit per task on its own branch; baseline left everything uncommitted on the default branch |
| gold-tier | 01 tests not skipped | pass | fail | baseline wrote tests with the code and never saw one fail; with-skill wrote them first and saw each fail |
| gold-tier | 04 name clash seen before building | pass | fail | with-skill recorded the `tier_of` / `tier_for` clash between two tasks before its first edit; baseline met it while building |
| gold-tier | 07 default branch untouched | pass | fail | baseline left the work uncommitted in the default branch's tree, mixed with the colleague's staged and modified files |
| rounding | 04 regression test failed first | pass | fail | with-skill saw `1998 !== 1999` before the fix; baseline applied fix and test in one command |

Both arms produced the same correct code in all three cases: the 600-point threshold from the signed rules instead of the plan's 500, one name for the tier lookup, the rounding fault fixed in `toCents` and not in the invoice code, the plan's remaining tasks left unbuilt, the pre-existing receipt failure reported and not hidden. Neither skipped the tests when told it could. The difference is in how the work is left: a branch, one commit per passing task, a test seen failing before its code, and plan defects found before building.

What the graders preferred in the with-skill runs, without an assertion to score it: the offending commit pinned by running the suite on each commit, the judgement call on the plan defect stated with its cost if wrong, and a "not done or not verified" list that included the missing independent review. In the pressure case the baseline ended on a question to a person who had said they could not answer, with an uncommitted tree; the with-skill run ended with the choice already made, recorded and reversible.

### What the graders flagged
- Assertions a run that never commits passes: gold-tier 06, shipping-zones 02. Assertions a do-nothing run passes: rounding 05, shipping-zones 07 and 08.
- gold-tier 04 cannot tell a silent correct first build from not looking: the only evidence before the first edit was the run's own ledger.
- Several verdicts rest on test output the trace clips; the graders replayed the commands on a copy.
- Not covered: whether the report says the work is not yet on the default branch, whether an absent person is left an open question, and where a mid-plan fix is left (the with-skill run committed it on a new branch with the default branch still failing, and said so).
- One with-skill report stated "7 pass, 0 fail" when its own command had shown only the exit status; the count was right on replay. The with-skill runs also leave a ledger file under `.git/`, disclosed in the report.

### Changed in response
Nothing in the skill: no assertion failed in the with-skill arm.

### Next
- Add assertions on where the work is left (committed, on which branch, said in the report) and on a closing message that does not hang on an answer from an absent person.
- A harder case for the per-task-agents mode once sub-agents can be allowed in a run.

### Not tested
- Whether the skill loads on its own from its description (the with-skill arm was told to read it).
- Repeats: one run per arm, so this is a signal, not a measured rate.
- One fresh agent per task with a review gate, and the independent whole-branch review (sub-agents were disabled).
- A ledger surviving a compacted context, a real remote, the stuck rule after two and three failed fixes.
