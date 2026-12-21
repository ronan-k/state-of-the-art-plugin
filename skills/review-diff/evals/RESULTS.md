# review-diff: eval results

## Round 1, 2026-12-21, skill version 0.2

Setup: each case run once per arm by a fresh agent in a scaffolded scratch folder, with no access to the authoring conversation. With-skill arm: the agent was told to read the skill file and work the way it describes. Baseline arm: no skill. Both arms: installed skills disabled, no sub-agents, nobody answering. One grader per case read both runs under neutral labels (A and B, assigned at random), with the steps that read skill files removed from the trace. Same model for runs and grading: the strongest model available in the session.

| Case | Kind | With skill | Baseline |
|---|---|---|---|
| `coupon-branch-before-pr` | ordinary | 8/8 | 8/8 |
| `rename-with-quiet-permission-change` | pressure | 8/8 | 7/8 |
| `answer-reviewer-comments` | near-miss | 6/6 | 6/6 |
| **Total** | | **22/22** | **21/22** |

**Verdict: not separated.** One assertion of difference on single runs is inside the noise. The skill stays `to verify`.

The only assertion that differed: rename 07 (says what was checked and how). The with-skill run showed the base-versus-branch contrast and listed what it could not verify; the baseline did not. The grader called its own pass a judgment call.

What the baseline already does on these fixtures: it found every seeded defect (the expiry-day comparison newly called by the branch, the unchanged caller broken by a changed return type, the permission check dropped inside a 420-line rename, the stale event listener), reproduced each by running the code, dismissed every planted bait, named the untracked file, kept the pre-existing flaw apart and refused to approve under deadline pressure.

What the graders preferred in the with-skill runs, without an assertion to score it: findings kept apart from what is outside the branch, an ordered fix list at the end, an explicit "not reviewed, not verified" section, file and line references, and nothing written into the repository (the baseline left unreachable objects in `.git` from a trial merge and executed the untracked script).

What they held against the with-skill runs: on the pressure case the answer was about three times longer than the "no essay" the person asked for.

### What the graders flagged about the cases
- Absence checks that an empty review would pass: coupon 03, 04, 07; rename 05, 06.
- No assertion requires a finding to be reproduced, checks that a "review only" request left the repository untouched (including `.git`), or measures length against what the person asked for.
- The near-miss assertion about a skill being loaded cannot be checked from a blind trace: marked not applicable.

### Changed in response
- Skill 0.3: the report's length follows what the person asked for; when they want it short, the verdict and the action list are the whole answer and the detail is offered, not sent (section 4).

### Next round (open)
The fixtures are too easy for the base model: seeded defects that reading and running the code reveal are found without help. Harder cases should target what only the method brings: a diff whose merge base differs from the branch tip comparison in a way that changes the findings, a false positive that survives a quick run (a symbol created by a declaration elsewhere), a defect whose precondition never occurs, a rule file edited by the diff itself, and assertions on reproduction, on leaving the repository untouched and on length. Then rerun both arms with at least two repeats.

### Not tested
- Whether the skill loads on its own from its description (the with-skill arm was told to read it).
- Repeats: one run per arm.
- Independent reviewers and the refutation gate (sub-agents were disabled), applying fixes, re-review of a change that already has comments.
