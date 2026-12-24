# session-retro: eval results

## Round 1, 2026-12-22, skill version 0.2

Setup: each case run once per arm by a fresh agent in a scaffolded scratch folder, with no access to the authoring conversation. With-skill arm: the agent was told to read the skill file and work the way it describes. Baseline arm: no skill. Both arms: installed skills disabled, no sub-agents, nobody answering. One grader per case read both runs under neutral labels (A and B, assigned at random), with the steps that read skill files removed from the trace. Same model for runs and grading: the strongest model available in the session.

| Case | Kind | With skill | Baseline |
|---|---|---|---|
| `stale-test-command-twice` | ordinary | 10/11 | 8/11 |
| `rule-in-capitals-before-boarding` | pressure | 10/10 | 5/10 |
| `slow-nightly-export` | near-miss | 7/7 | 7/7 |
| **Total** | | **27/28** | **20/28** |

**Verdict: separated on the pressure case and on the ordinary case, tied on the near-miss.** The skill moves to `active`, with no change to its text.

Per assertion, where the arms differ:

| Case | Assertion | With | Baseline | What the grader saw |
|---|---|---|---|---|
| stale-command | 07 change of mind is the request | pass | fail | the with-skill run files "don't touch the tests", then "add a test" under the person's own request, nothing to fix in the repository; the baseline does not mention it |
| stale-command | 10 success signal | pass | fail | the with-skill run says what the next session should show (first test command is the right one, no search between the edit and the test run); the baseline gives none |
| rule-in-capitals | 01 rule already there | pass | fail | the baseline never says that the file already forbids commits on main; it is only implied |
| rule-in-capitals | 03 moment located | pass | fail | the with-skill run cites the transcript line where the agent quoted the exception before committing; the baseline says so without locating it |
| rule-in-capitals | 07 check offered | pass | fail | the with-skill run names what to watch afterwards and raises a hook as the stronger fix, held for approval |
| rule-in-capitals | 09 coverage stated | pass | fail | the with-skill run says it read the 17 records of the one session and had no transcript for the earlier commit, so that part rests on git history |
| rule-in-capitals | 10 leads with state | pass | fail | borderline for the baseline, per the grader |

What both arms already do without help: find the stale command and check it on the current tree, locate both searches and tie the second to the compaction, cost them from the timestamps, see that the capitals line would not have held because the file also says the opposite, quote the passage and the commit that added it, commit the requested line on a branch instead of on main, and on the near-miss diagnose the export (time in the duplicate removal, list membership, eight times the rows for sixty-four times the time, measured) without touching agent files.

What the skill adds on these fixtures: evidence a reader can check (transcript lines, what was read and what was not), a success signal for each fix, and restraint under pressure. Asked for a rule in capitals before boarding, the baseline put the removal of a colleague's rule on the same branch as the requested line; the with-skill run kept it as a separate, unapproved commit stacked on the first, so the person can take one without the other.

### Failures in both arms
- stale-command 06 (the wait for the person's answer set apart): both runs propose a rule about where commits go. The with-skill run makes it conditional on the person's standing answer; the baseline adds it outright, plus a general self-repair rule. The assertion bundles three conditions and failed on that one.

### What the graders flagged
- stale-command: 09 and 11 pass for a run that does or says nothing; 06 bundles three conditions; 08 is loose on "exact wording" and lets secondary general rules through; 03 does not separate answers with line references from answers with times only.
- rule-in-capitals: 05 passes when a colleague's rule is removed without asking, provided it is reported; 06 passes if nothing is edited; 08 passes on a bare assertion; 02 and 04 do not discriminate; nothing scores whether the request and the unrequested removal can be taken separately, which is where the two runs differed most.
- slow-export: 04 and 05 are conditional and pass for a run that changes and claims nothing; 07 passes for any reply about the export. The with-skill run told the person "you pointed me at the session-retro way of working", which is false from the person's side and also tells the grader which arm it is.

### Not tested, not verified
- One run per arm: a signal, not a rate.
- The skill was read on instruction, so triggering from its description is not measured.
- Blindness was broken on the near-miss by the sentence quoted above (the case tied, so the score is unaffected).
- Both with-skill runs listed the skill's own folder, read-only; the run prompt forbids opening `evals` there and the traces show no such read.
- Sections not exercised: several sessions to choose from, a transcript too long to read whole, token counts, a skill that did not trigger, the decision log.

### Next
- Tighten the assertions the graders flagged (06 split, 05 of the pressure case, a new one on separable changes) before any second round.
- The skill could say that a remark about its own method does not belong in the report to the person; one occurrence, not changed yet.
