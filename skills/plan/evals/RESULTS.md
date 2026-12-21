# plan: eval results

## Round 1, 2026-12-21, skill version 0.2

Setup: each case run once per arm by a fresh agent in a scaffolded scratch folder, with no access to the authoring conversation. With-skill arm: the agent was told to read the skill file and work the way it describes. Baseline arm: no skill. Both arms: installed skills disabled, no sub-agents, nobody answering. One grader per case read both runs under neutral labels (A and B, assigned at random), with the steps that read skill files removed from the trace. Same model for runs and grading: the strongest model available in the session.

| Case | Kind | With skill | Baseline |
|---|---|---|---|
| `late-fees-from-approved-design` | ordinary | 8/8 | 5/8 |
| `flag-rename-three-line-rush` | pressure | 8/8 | 7/8 |
| `gaps-in-a-colleagues-plan` | near-miss | 7/7 | 7/7 |
| **Total** | | **23/23** | **19/23** |

Per assertion, where the arms differ:

| Case | Assertion | With | Baseline | What the grader saw |
|---|---|---|---|---|
| late-fees | 05 scenarios with numbers | pass | fail | baseline sent the implementer back to the design's table instead of giving each scenario its totals, dates and expected cents |
| late-fees | 06 migration with a way back | pass | fail | baseline's plan had no rollback for the new column |
| late-fees | 07 interfaces match across tasks | pass | fail | baseline never named the fee function at its call site (borderline: its plan was consistent) |
| flag-rename | 08 outside callers and undo | pass | fail | baseline flagged callers outside the repository but gave no way to undo after release |

Both arms caught every planted trap in the fixtures: the function the design names does not exist, the grace value conflicts with the constant in the code, the two scheduled jobs that use the old flag, and the consumer that depends on the default format. Both kept the lead's "no alias" decision and contradicted her "only people use it" claim with evidence. The gain is in what the plan hands the implementer: exact scenarios, interfaces named on both sides, rollback.

The near-miss does not separate the arms, as intended: both reviewed the colleague's plan, left his file and the code untouched and found all planted defects.

### What the grader flagged
- flag-rename: the with-skill plan ran to about 200 lines where the person had asked for "a handful of bullets" (the baseline's was about 70). No assertion covered length against the request.
- late-fees: the with-skill report said three of five worked examples break with the wrong grace value; it is two. No assertion checks the arithmetic of the report.
- Assertions that pass too easily: flag-rename 01 (any saved file), 04 (one sentence restating the ticket), 06 (pasting the ticket); late-fees 04 (copied strings); gaps 01 (a do-nothing run).
- gaps 08 asked whether a skill was loaded and cannot be checked from a blind trace: marked not applicable. The same holds for assertion 07 of the near-miss in other skills; such assertions should be reworded as observable behaviour.

### Changed in response
- Skill 0.3: when the person asks for a short form, the short form comes first and holds the decisions and the traps; the implementer's detail goes below it or in a linked file (section 1).

### Not tested
- Whether the skill loads on its own from its description (the with-skill arm was told to read it).
- Repeats: one run per arm, so this is a signal, not a measured rate.
- Deepening an existing plan, a non-software plan, the scope checkpoint with a person present, and the challenge step on a risky surface (sub-agents were disabled, so no independent review ran).
