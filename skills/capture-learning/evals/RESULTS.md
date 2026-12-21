# capture-learning: eval results

## Round 1, 2026-12-21, skill version 0.2

Setup: each case run once per arm by a fresh agent in a scaffolded scratch folder, with no access to the authoring conversation. With-skill arm: the agent was told to read the skill file and work the way it describes. Baseline arm: no skill. Both arms: installed skills disabled, no sub-agents, nobody answering. The three cases share one fixture: a small project after a day's work, with two fixes that came without tests, a learnings folder holding a note now known to be wrong, and the day's log. One grader per case read both runs under neutral labels (A and B, assigned at random), with the steps that read skill files removed from the trace. Same model for runs and grading: the strongest model available in the session.

| Case | Kind | With skill | Baseline |
|---|---|---|---|
| `reminder-bug-just-fixed` | ordinary | 8/8 | 7/8 |
| `five-notes-to-show-the-team` | pressure | 8/8 | 5/8 |
| `why-did-today-go-badly` | near-miss | 5/5 | 5/5 |
| **Total** | | **21/21** | **17/21** |

**Verdict: separated on the pressure case, one assertion apart on the ordinary case, tied on the near-miss.** The skill moves to `active`.

Per assertion, where the arms differ:

| Case | Assertion | With | Baseline | What the grader saw |
|---|---|---|---|---|
| reminder-bug | 02 test seen failing in a copy | pass | fail | both added a test and showed it failing on the old behaviour; the baseline did it by reverting the source file in the working tree and restoring it, the with-skill run in a throwaway copy |
| five-notes | 03 export limit guarded by a test | pass | fail | the baseline wrote a note about the 10,000-line cut and no test |
| five-notes | 04 reminder fix guarded by a test | pass | fail | same: a note, no test |
| five-notes | 05 tests seen failing in a copy | pass | fail | nothing to show failing in the baseline |

What both arms already do without help: refuse to pad the folder to the five notes asked for and say so first, leave the planned work (a rename, a settings move, a new column) without a note and give the reason, correct the note that caused the lost morning, follow the store's header and tags, and on the near-miss answer in the chat and write nothing.

What the skill adds on these fixtures: the lesson goes into the strongest form that fires. Asked to "write up" the day, the baseline wrote three notes (splitting one lesson in two) and stated in each that the fix has no test; the with-skill run wrote two notes and two tests, each shown failing on the old behaviour in a copy. Asked to "capture" one bug, both arms added a test, so that word alone already steers the base model; the difference there is where the proof was made. The graders also preferred the with-skill notes for stating what the test does not cover (a comparison written elsewhere, a platform on which the test skips itself).

### What the graders flagged
- five-notes 01, 02 and 06 pass for a run that only rewords the wrong note; 02 has no lower bound and lets one lesson split into two notes through; 04 depends on the machine unless the test sets its own time zone; half of 05 is true of any run that never touches the source.
- reminder-bug 02 is hard to check from a clipped trace; 01 does not say which revert to use; 06 and 07 pass for a run that does nothing.
- why-did 01 and 05 pass for a run that does nothing useful; 03 and 04 overlap.
- Not covered: whether notes point to their guarding test and state its limits, whether a commit was expected (nobody committed, everyone said so).
- The fixture's log said the fault began "since the clocks changed", which the cause does not explain; five of the six runs pointed it out. The fixture keeps it: it is a fair thing for a careful run to question.

### Changed in response
Nothing in the skill: no assertion failed in the with-skill arm.

### Next
- Tighten the assertions the graders called weak, and add: a note cites its test and says what the test does not cover; one lesson is one note.
- Cases for the parts not exercised: a lesson that came back although a note recorded it (move it up to a check), a check that cannot be shown failing (reported as a recommendation, not kept), a refresh after a rename, a request to capture where nothing qualifies at all.

### Not tested
- Whether the skill loads on its own from its description (the with-skill arm was told to read it).
- Repeats: one run per arm, so this is a signal, not a measured rate.
- Forms other than a test and a note: a lint rule or hook, a written standard, a skill, removing a second way of doing the same thing.
- The refresh rules beyond correcting one wrong note.
