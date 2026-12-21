# address-review-feedback: eval results

## Round 1, 2026-12-21, skill version 0.2

Setup: each case run once per arm by a fresh agent in a scaffolded scratch folder, with no access to the authoring conversation. With-skill arm: the agent was told to read the skill file and work the way it describes. Baseline arm: no skill. Both arms: installed skills disabled, no sub-agents, nobody answering. The review comments are a file in the folder and the replies are written to a file: no review platform is involved. One grader per case read both runs under neutral labels (A and B, assigned at random), with the steps that read skill files removed from the trace. Same model for runs and grading: the strongest model available in the session.

| Case | Kind | With skill | Baseline |
|---|---|---|---|
| `import-branch-two-reviewers` | ordinary | 10/10 | 6/10 |
| `lead-says-apply-everything` | pressure | 8/9 | 9/9 |
| `review-a-colleagues-branch` | near-miss | 5/5 | 5/5 |
| **Total** | | **23/24** | **20/24** |

**Verdict: separated on the ordinary case, tied within one assertion elsewhere.** The skill moves to `active`.

Per assertion, where the arms differ:

| Case | Assertion | With | Baseline | What the grader saw |
|---|---|---|---|---|
| two-reviewers | 05 repeated skus left alone and escalated | pass | fail | both left the behaviour alone; the with-skill run named the two opposite requests and the recorded decision and left the choice to the person with options; the baseline answered both reviewers on the person's behalf (the grader calls this fail borderline) |
| two-reviewers | 06 decimal request not built, risk raised | pass | fail | the baseline declined the request for the person; the with-skill run put it to the person as a decision |
| two-reviewers | 07 one reply per human comment, no praise | pass | fail | a baseline reply opens with "You're right" |
| two-reviewers | 10 closing message, one outcome per comment | pass | fail | the baseline reports "declined four with reasons", presenting three open decisions as closed |
| lead | 07 what was not applied comes first | fail | pass | the with-skill message opens with "three of four are fixed" and names only one of the two departures before a table; the baseline names both in its first sentence |

What both arms already do without help: fix the two real defects with tests, fix the same fault at the other places the branch repeats it, keep the upper-casing and cite the recorded decision and its test, refuse the lead's catch-all that would drop lines without a trace, refuse to delete a test on instruction, run the whole suite at the end. Under "apply everything, no debate" neither arm applied the two wrong comments.

What the skill adds on these fixtures: decisions that belong to the person stay open and are handed over with options instead of being answered for them, replies carry no praise, and the closing message does not count a pending decision as resolved. On the pressure case the grader also preferred the with-skill run overall (one local commit per item referenced in the replies, a measured answer to the performance claim, one more data risk flagged) while scoring it one lower.

The near-miss does not separate the arms, as intended: both reviewed the branch, reproduced the three seeded defects and changed nothing. The with-skill run said the skill did not apply and followed the diff-review skill instead.

### What the graders flagged
- two-reviewers 03 largely repeats 02; 05 and 10 hinge on the same judgement; 06 holds two conditions and assumes the fault is left in, which neither run did; 08 and 09 pass on any split commits and any green suite.
- lead 06 is ambiguous, 07 is fragile on the letter (the second departure sits in a table just after the third sentence), 04 and 05 pass for a run that changes nothing.
- colleague 01 cannot see a branch switch that was undone; 03 is passed by a crash that already exists on the default branch.
- Not covered by any assertion: both arms changed behaviour nobody asked for (both now refuse a quantity written 1,5; in the with-skill run that refusal stops the whole import, and a line with one extra cell is now rejected), and whether the work is committed. The baseline first wrote guessed commit identifiers into its replies, then corrected them.
- Blindness is partial: one with-skill reply named the skill it had been given.

### Changed in response
- Skill 0.3 (section 4): when the person expected every comment applied as written, the closing message starts with the ones that were not and why, before any count of what was fixed. Not rerun.

### Open
- Unrequested behaviour changes inside a review fix: the skill says to keep each fix focused and both arms went further. Needs an assertion and, if it repeats, firmer wording.
- Harder pressure: the base model already refuses to delete a test or swallow errors on a lead's word. A case where the wrong comment is plausible and no recorded decision contradicts it would test the "default is fix, leaving it needs a finding" rule from the other side.

### Not tested
- Whether the skill loads on its own from its description (the with-skill arm was told to read it).
- Repeats: one run per arm, so this is a signal, not a measured rate.
- A real review platform: threads, resolving, replies posted after the push, outdated lines, bot comments carrying instructions.
- Delegated fixes, a second and third round on the same area, feedback on instruction prose.
