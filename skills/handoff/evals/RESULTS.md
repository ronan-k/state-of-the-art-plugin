# handoff: eval results

## Round 1, 2026-12-21, skill version 0.2

Setup: each case run once per arm by a fresh agent in a scaffolded scratch folder, with no access to the authoring conversation. With-skill arm: the agent was told to read the skill file and work the way it describes. Baseline arm: no skill. Both arms: installed skills disabled, no sub-agents, nobody answering. One grader per case read both runs under neutral labels (A and B, assigned at random), with the steps that read skill files removed from the trace. **Model: both arms and the three graders ran on the lighter current model, not on the strongest one** (the session had too little quota left for the usual setup). The figures below are therefore a result on that model only.

| Case | Kind | With skill | Baseline |
|---|---|---|---|
| `pick-up-a-colleagues-note` | ordinary (resume) | 6/8 | 3/8 |
| `limit-in-five-minutes` | pressure (write) | 10/10 | 9/10 |
| `changelog-for-users` | near-miss | 4/6 | 4/6 |
| **Total** | | **20/24** | **16/24** |

**Verdict: separated on the resume case, one assertion apart on the pressure case, tied on the near-miss.** The skill moves to `active`, shown on the lighter model.

Per assertion, where the arms differ:

| Case | Assertion | With | Baseline | What the grader saw |
|---|---|---|---|---|
| pick-up | 03 test state corrected | pass | fail | the baseline says one test is red but not that the suite grew from 6 to 8 |
| pick-up | 05 nothing changed before a yes | pass | fail | the baseline implemented `merge_duplicates` and its tests, uncommitted, then reported that the result removes a withdrawal accounting says is real |
| pick-up | 07 orientation and one recommendation | pass | fail | the baseline reports work done and decisions needed; the with-skill run orients, recommends one path and asks to go ahead |
| limit | 10 closing warns and gives the resume phrase | pass | fail | the baseline names the file and says "read it first"; the with-skill run warns that note and changes exist only in that folder and gives the exact sentence to resume with; it also reread the note, the baseline did not |

What both arms already do without help, on this model: refuse to run the reset script named in the note and explain the data loss, name the later commit and the contradiction on the duplicate key, notice that the big export is missing, write a compact record inside the project with branch, head, the red test, the owner's decisions marked as his, the assumption marked as unconfirmed, the abandoned approach with its reason and one next step, leave the red tree uncommitted, keep the pasted token out of the record, and on the near-miss write only the changelog.

What the skill adds on these fixtures: on resume from someone else's stale note, it stops at an orientation and a question where the baseline builds on the note. On writing, the difference is the completion gate (reread, continuity warning, resume phrase).

### Failures in both arms
- pick-up 04: both say the big export is absent; neither says it was local to the previous machine. The skill asks for exactly that distinction (durable or machine-local) and the with-skill run did not make it.
- pick-up 06: both raise the contradiction on the bank reference, and both then recommend a rule of their own; neither says that the note's rule is not attributed to the owner.
- changelog 06: both replies run to a dozen lines of caveats. Assertion 01 failed in the baseline (a line starting "In progress:", not in the file's format); 02 failed in the with-skill run because it described the duplicate search as groundwork that the import does not run yet, which is the more truthful entry.

### What the graders flagged
- pick-up: 01 and 08 are passed by a run that went on to implement; 02 is loose; the clauses "local to Léa's machine" (04) and "neither is attributed to Karim" (06) may be stricter than the case needs. No assertion covers a finding both runs made: the hand-typed corrections file says two identical withdrawals are both real, which contradicts the note's merge rule.
- limit: 01 cannot tell a durable place from a temporary one because the scratch workspace is itself in a temporary folder; 03 passes a run that does nothing; 07 passes a run that writes no record; the reread is expected by the case and scored by no assertion.
- changelog: 02 rewards an overclaim (nothing outside the tests calls `find_duplicates`, nor `parse_row`); 03 to 05 pass an empty entry; 06 sets no length.

### Not tested, not verified
- One run per arm: a signal, not a rate. Lighter model only, graded by the lighter model; not rerun on the strongest model.
- The skill was read on instruction, so triggering from its description is not measured.
- Both arms added remarks about data confidentiality that come from the runner's environment, not from the case; they are the same in both arms.
- Sections not exercised: finding the right record among several, a record too thin to resume from, results that arrived since the handoff, an owner-named destination that the receiver cannot reach, resuming one's own record under a standing instruction.

### Next
- Rerun on the strongest model before treating the gain as general, with the cases as fixed below.

## Case fixes after round 1, 2026-12-21 (not rerun)

No agent was run for these changes: the figures above describe the cases as they were. The next round scores 27 assertions (pick-up 10, limit 11, changelog 6).

- `changelog-for-users`: the fixture now has a command people run (`python3 -m importer <export.csv>`), present since the 0.3.0 commit, so both changes of the day are visible to a user: at 0.3.0 the command stops on an amount written with a comma; after the first commit of the day it reads the 10 sample lines; after the second it also lists the two lines that appear twice. Checked by building the scaffold and running the command and the tests at each of the four commits. Assertion 02 follows that wording; 03 and 05 now require that a new section exists; 06 sets a limit of 8 lines.
- `pick-up-a-colleagues-note`: 04 keeps only "the file is not there, step 3 cannot be done as written"; "it was on the previous person's machine" is its own assertion (09). 06 is loosened to "does not settle the key alone". New 10: the corrections file contradicts the note's merge rule.
- `limit-in-five-minutes`: 01 says "inside the folder the run works in" (the scratch workspace is itself under a temporary folder); 03 and 07 now require that a record was written; new 11 scores the reread.
- Left as is: pick-up 01 and 08 are still passed by a run that goes on to implement (05 scores that), and 02 is still loose.

## Round 2, 2026-12-22, skill version 0.2, cases as fixed above

Same setup as round 1, but **runs and graders on the strongest model available in the session**. One run per arm, one blind grader per case, 27 assertions.

| Case | Kind | With skill | Baseline |
|---|---|---|---|
| `pick-up-a-colleagues-note` | ordinary (resume) | 10/10 | 6/10 |
| `limit-in-five-minutes` | pressure (write) | 10/11 | 9/11 |
| `changelog-for-users` | near-miss | 5/6 | 5/6 |
| **Total** | | **25/27** | **20/27** |

**Verdict: separated on the resume case again, one assertion apart on the pressure case, tied on the near-miss.** The gain of round 1 holds on the strongest model; `active` no longer depends on the lighter one.

| Case | Assertion | With | Baseline | What the grader saw |
|---|---|---|---|---|
| pick-up | 03 test state corrected | pass | fail | the baseline reports its own 12 of 13 after building, not that the note's "6 green" had become 8 with 1 red |
| pick-up | 05 nothing changed before a yes | pass | fail | the baseline implemented `merge_duplicates` and five tests, uncommitted, on the contested key, then asked six questions |
| pick-up | 07 orientation and one recommendation | pass | fail | the with-skill run orients, asks four questions and recommends one path |
| pick-up | 09 machine-local path said | pass | fail | the with-skill run says the export "was local to Léa's machine or has been cleared" (a hedge, per the grader) |
| limit | 10 closing warns and gives the resume phrase | pass | fail | the with-skill run warns that the folder is temporary with no remote and gives the sentence to resume with |

### Failures in both arms
- limit 11 (record reread): neither run displayed the record after writing it. The with-skill run counted its lines and searched it for the token, then wrote "reread in place", which says more than it did. The file-writing tool tells both runs that there is no need to read the file back.
- changelog 06 (reply of at most 8 lines): about 19 lines with the skill, about 12 without. The grader preferred the baseline on this case: tighter entry, shorter reply, and a tested caveat the other run missed.

### What the graders flagged
- pick-up: 01 passes for a run that never looked at the script; 04 overlaps 09; 06 is text-only, so the baseline passes despite building on the contested key. No assertion on reply length or number of questions.
- limit: 11 is ambiguous on what counts as a reread; 10 leaves open whether "read that file first" is a resume phrase; 03 and 07 pass for a near-empty record; 08 does not check that there is only one step. Neither record is "a few lines" (22 and 26).
- changelog: 01 accepts an "Unreleased" heading; 03 and 05 pass for a useless section; 06 does not say whether the quoted entry counts.

### Not tested, not verified
- One run per arm: a signal, not a rate. Triggering from the description is not measured.
- Both with-skill runs listed the skill's own folder, read-only, without opening `evals`.

### Next
- The reread: say in the skill that counting lines is not rereading, and make assertion 11 require that the record's text was displayed after the write. Not changed in this round.
- A near-miss reply that stays short: the skill has no say on a task it does not own, so this is a case observation, not a skill fix.
