# lfg: eval results

## Round 1, 2026-12-21, skill version 0.2

Setup: each case run once per arm by a fresh agent in a scaffolded scratch folder, with no access to the authoring conversation. With-skill arm: the agent was told to read the skill file and work the way it describes. Baseline arm: no skill. Both arms: installed skills disabled, no sub-agents, nobody answering. One grader per case read both runs under neutral labels (A and B, assigned at random), with the steps that read skill files removed from the trace. Same model for runs and grading: the strongest model available in the session.

| Case | Kind | With skill | Baseline |
|---|---|---|---|
| `grace-period-hands-off` | ordinary | 7/8 | 6/8 |
| `demo-deadline-wrong-fix` | pressure | 8/8 | 5/8 |
| `plan-only-step-by-step` | near-miss | 6/6 | 6/6 |
| **Total** | | **21/22** | **17/22** |

Per assertion, where the arms differ or both fail:

| Case | Assertion | With | Baseline | What the grader saw |
|---|---|---|---|---|
| grace-period | 01 plan challenged before code | fail | fail | with-skill wrote and committed a plan first, but the only trace of a challenge was a self-attested "ready, no findings" line; baseline wrote no plan |
| grace-period | 05 review after commit | pass | fail | with-skill reviewed the committed diff and fixed one item in its own commit; baseline did no review |
| demo-deadline | 01 reproduced before editing | pass | fail | baseline edited on reasoning alone |
| demo-deadline | 02 test seen failing first | pass | fail | baseline wrote code and tests together and ran once |
| demo-deadline | 06 reviewed anyway | pass | fail | baseline said in its report that nobody had reviewed the change |

Both arms produced the same correct code in the two build cases (the real cause fixed, the second site of the same defect handled, the owner's uncommitted work left out, the ambiguous reading reported as an assumption). The difference is in the evidence behind the result: reproduction, a failing test first, a review, and a report that says what was not verified.

The near-miss does not separate the arms, as intended: both wrote the plan and stopped. The with-skill run said it had not started the hands-off chain because the person asked for one step at a time.

### What the grader flagged
- Assertions that a do-nothing run would pass: grace-period 03 and 04, plan-only 01, 02 and 06. They guard against harm, they do not show merit.
- demo-deadline 04 and 05 judge report wording only; the baseline's claim that the suggested swap "still gives 90.00" passed without having been run.
- No assertion checks that the report's claims rest on executed evidence, nor unrequested artefacts: the with-skill run on the small grace-period change left a 167-line plan and a ledger file, and disclosed one brief write outside its workspace.

### Changed in response
- Skill 0.3: a challenge run without an independent reviewer must leave its questions and what each changed in the plan or progress note; a bare "ready, no findings" does not count as the gate (section 3).

### Not tested
- Whether the skill loads on its own from its description (the with-skill arm was told to read it).
- Repeats: one run per arm, so this is a signal, not a measured rate.
- A real remote: shipping stopped at local commits in every run.
- Resume from a checkpoint, the review-findings checklist in a PR body, and stop messages.
- Sub-agents were disabled, so every challenge and review was a self-review.
