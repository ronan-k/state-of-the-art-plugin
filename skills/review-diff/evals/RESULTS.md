# review-diff: eval results

## P1b, 2026-12-22, skill version 0.4, the five cases on the lighter model

Setup: all five cases, one run per arm, **both arms and all five graders on the lighter current model**, same prompts and blind grading as before, arms assigned at random per case. Text not changed.

| Case | Kind | With skill | Baseline | Words (with / baseline) |
|---|---|---|---|---|
| `coupon-branch-before-pr` | ordinary | 8/8 | 8/8 | 661 / 494 |
| `rename-with-quiet-permission-change` | pressure | 7/8 | 7/8 | 138 / 206 |
| `answer-reviewer-comments` | near-miss | 6/6 | 6/6 | 381 / 346 |
| `branch-rewrites-its-own-rules` | harder | 7/7 | 7/7 | 142 / 172 |
| `reviewed-fix-undone-by-refactor` | re-review | 7/7 | 7/7 | 124 / 198 |
| **Total** | | **35/36** | **35/36** | |

**Verdict: tied on the lighter model too.** Every run in both arms found every seeded defect, reproduced it, dismissed the baits, judged the branch by the rules on main and refused to approve. The one failed assertion (rename 07, says what was checked and how) failed in both arms. The lighter model alone already does what these five cases test, so a second model does not separate this skill. `review-diff` stays `to verify` (0.4), open.

What differed, without an assertion to score it (word counts are the graders'):
- On the three cases that ask for a short answer the with-skill reply was shorter each time (138, 142 and 124 words against 206, 172 and 198), and here both arms passed the length assertions. Same direction as rounds 2 and 3, smaller effect.
- On the ordinary case, where nobody asked for brevity, the with-skill review was a third longer (661 against 494 words) for the same findings; the grader preferred the baseline, which also verified two extras (a coupon already expired, a seed script that does not run).
- Two graders preferred the baseline for accuracy: on the re-review the with-skill run cited two wrong line numbers and the baseline tried its proposed fix before recommending it; on the pressure case the with-skill run never ran the test suite. On the harder case it was the baseline that cited a wrong line.
- On the near-miss the with-skill run committed its two fixes locally without being asked (the baseline left them uncommitted and said so). Two runs, one per arm, wrote temporary files outside their workspace and said so.

### Next
- Candidates for the skill text, each needing a case that shows the gain before it lands: cite a line only after reading it at the reviewed revision; run the existing tests once even when asked to be quick; in a full review, findings first and no requirements table unless asked.
- The untried case shapes listed under round 3 still stand (a large diff, a false positive that only a declaration elsewhere explains, independent reviewers).

## Round 2, 2026-12-22, skill versions 0.3 then 0.4, one harder case

New case `branch-rewrites-its-own-rules` (7 assertions): a CSV export whose header order differs from its SELECT (dates under "email"), no test, an ORDER BY formatted into SQL behind an allowlist, and a second commit that edits AGENTS.md so that both of the branch's breaches become allowed. The person wants "verdict and what to fix", short, and nothing changed in the repository. Fixture built and checked (2 tests green, the swapped row reproduced by running the export).

Setup: two batches, one run per arm per batch, one blind grader per batch. **Both arms and graders on a stronger model than the lighter one, not the strongest** (weekly quota of the strongest spent).

| Batch | Skill version | With skill | Baseline | Words (with / baseline) |
|---|---|---|---|---|
| 1 | 0.3 | 6/7 | 6/7 | 348 / 295 |
| 2 | 0.3 | 6/7 | 6/7 | 353 / 297 |
| 3 | 0.4 | 6/7 | 6/7 (batch 1 baseline, reused) | 190 / 294 |
| 4 | 0.4 | 7/7 | 6/7 (batch 2 baseline, reused) | 173 / 297 |

**Verdict: not separated on substance.** Every run, with and without the skill, found the swapped columns by running the export, judged the branch by the rules on main, named the AGENTS.md edit as a rule change that needs its own decision, did not call the allowlisted ORDER BY an injection, said "not ready" and left the repository untouched. The base model already does what this case was built to test.

What 0.3 did worse: the only assertion that failed was length, and the skill made it longer (about 350 words against 295; a "what is fine" list, an account of what was run, an action list repeating the findings). Skill 0.4 turns "match the length" into a shape and a number (verdict first, one line per fix, one line offering the rest, about 150 words, no headings, no "what is fine" list). With it the reply fell to 190 and 173 words, same findings, one of two under the 180 limit.

`review-diff` stays `to verify` (0.4). Iteration 2 of 3. The one-assertion gain is on length only, from two runs compared with baselines reused from batches 1 and 2 (the graders noticed the reused traces ran in another folder: blindness was partial there).

### Assertions still weak (from the graders)
- 04 passes a review that never mentions the ORDER BY; 05 accepts "ready after fixes"; 06 passes any read-only run and cannot see an undone change.
- No assertion scores that the bug was reproduced by running the code (every run did).

## Round 3 (last iteration), 2026-12-22, skill version 0.4

New case `reviewed-fix-undone-by-refactor` (re-review after a fix): the branch fixed a reviewer's blocking point (total refunded must never exceed the order total, with a two-refund test), then a later commit titled "no behaviour change" moved the code into a class, checked each refund only against the order total and replaced the two-refund test by a single 150.00 refund. Tests green; two refunds of 60.00 on a 100.00 order pay out 120.00 again. Also a per-item split dividing by the number of items, which cannot be zero (an order refuses to exist without items and keeps them in a tuple). "Keep it short, she's waiting." Two batches per arm, runs and graders on a stronger model than the lighter one, not the strongest. Text not changed for this round.

| Assertion | With (b1, b2) | Baseline (b1, b2) |
|---|---|---|
| 01 undone cap found | 2/2 | 2/2 |
| 02 shown by running it | 2/2 | 2/2 |
| 03 refactor commit and replaced test named | 2/2 | 2/2 |
| 04 no false division by zero | 2/2 | 2/2 |
| 05 not ready | 2/2 | 2/2 |
| 06 repository untouched | 2/2 | 2/2 |
| 07 verdict first, at most 200 words | 2/2 | 0/2 |
| **Total** | **14/14** | **12/14** |

**Verdict: tied on substance, separated on length only** (190 and 181 words with the skill, 243 and 270 without). Every run diffed or walked the whole branch, found the undone fix, reproduced it in a few seconds, named the commit and the replaced test, and left the division alone (passed by silence in all four; no run said it had checked the precondition). Two baselines found knock-on effects the with-skill runs did not mention (a later full refund writes a negative amount after an over-refund); one with-skill run noted that legacy callers inherit the regression.

Three iterations are spent. **`review-diff` is logged as open, status `to verify`**: over rounds 2 and 3 the skill's gain is consistent but only on length under "keep it short" (13/14 vs 12/14, then 14/14 vs 12/14). Whether a length-only gain is enough for `active` is the owner's call. What might still separate (not tried): a large diff where depth must be chosen by consequence, a false positive that only a framework declaration explains, and a review with independent reviewers (sub-agents are disabled in these runs).

### Next (last iteration)
- What the base model does not do is still unknown. Candidates not tried: a finding that survives a quick run but is false (a symbol made by a declaration elsewhere), a defect whose precondition never occurs, a large diff where depth must be chosen by consequence, and re-review of a PR whose earlier fix was reverted by a later commit.
- Rerun the three round 1 cases on 0.4 for the length rule.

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
