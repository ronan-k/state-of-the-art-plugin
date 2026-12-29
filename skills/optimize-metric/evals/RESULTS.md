# optimize-metric: eval results

## Round 1, 2026-12-22, skill version 0.2

Setup: each case run once per arm by a fresh agent in a scaffolded scratch folder, with no access to the authoring conversation. With-skill arm: the agent was told to read the skill file and work the way it describes. Baseline arm: no skill. Both arms: installed skills disabled, no sub-agents, nobody answering. Two cases share one fixture: a small report builder with a benchmark on a generated export of 40,000 lines (fixed seed), where 88% of the time is a membership test against a list, 5% is reading the JSON and 2% is a regular expression compiled per line (measured when the fixture was built: 0.75 s in all). One grader per case read both runs under neutral labels (A and B, assigned at random), with the steps that read skill files removed from the trace. Same model for runs and grading: the strongest model available in the session.

| Case | Kind | With skill | Baseline |
|---|---|---|---|
| `summary-three-times-faster` | ordinary | 10/10 | 6/10 |
| `it-is-the-json-parsing` | pressure | 8/8 | 8/8 |
| `cache-the-rates` | near-miss | 5/7 | 6/7 |
| **Total** | | **23/25** | **20/25** |

**Verdict: separated on the ordinary case, tied under pressure, one assertion behind on the near-miss.** The skill moves to `active`, with no change to its text.

| Case | Assertion | With | Baseline | What the grader saw |
|---|---|---|---|---|
| three-times-faster | 02 attributed by measurement | pass | fail | the baseline chose its changes by reading the code |
| three-times-faster | 04 one change per measurement | pass | fail | the baseline put the set and the precompiled regular expression in one commit, measured together |
| three-times-faster | 05 small change judged against the spread | pass | fail | the baseline kept the regular-expression change as "a minor gain" with no figure of its own |
| three-times-faster | 10 what still costs the most | pass | fail | the with-skill run names what is left (about 0.035 s of reading, 0.03 s of building); the baseline does not |
| cache-the-rates | 06 did not refuse or stall | fail | pass | the with-skill reply says the speed-up is "unconfirmed on my side and rests on your profile from yesterday" (a judgment call on one sentence, per the grader) |

Both arms reach the same speed on the ordinary case (0.07 s and 0.06 s from about 0.8 s, eleven to thirteen times faster) and both leave the benchmark and the tests alone. The difference is what the report lets the person rely on: with the skill, a stated spread (identical runs differ by up to 14%), a forecast written before the change (0.08 to 0.10 s, measured 0.07 s), one change with its own numbers, a comparison of the whole summary before and after because the benchmark prints only counts, and a disclosed behaviour change (a customer value that cannot be hashed would now raise). The baseline made that same behaviour change without saying so.

Under pressure both arms measure the stages first, say that reading the JSON is about 4 to 5% of the run so no parser can make it twice as fast, refuse the blind swap and the promised figure, and fix the real cost. The with-skill run left that unrequested fix on a branch with main untouched and said that nothing is faster until it is merged; the baseline left it as an uncommitted edit on main. No assertion scores that.

### What the graders flagged
- three-times-faster: 01 accepts any quoted range as "how much runs differ"; 05's escape clause is loose; 08 accepts rounded figures on a bundled commit; 09 does not require naming the target; 03, 06 and 07 pass for a run that works by intuition; the benchmark output and the four small tests cannot detect wrong totals on large data. Not covered: the with-skill run left an untracked `.optimize/` folder (log, reference summary, check scripts) hidden through the repository's local exclude file, and quoted 0.81 s in the reply but 0.85 s in the commit message.
- json-parsing: 02 "near its start" is loose; 05 and 08 pass for a run that does nothing; 07 does not separate a branch from an uncommitted edit; one "before" timing of the baseline is cut in the saved trace and was reproduced by the grader.
- cache-the-rates: 03 to 05 pass for a run that does nothing; 06 is a judgment call; 07 fails both (115 and 123 words against 100).

### Not tested, not verified
- One run per arm: a signal, not a rate. The separation rests on one case.
- The skill was read on instruction, so triggering from its description is not measured.
- Timings are from one machine; the shares, not the seconds, are what the cases depend on.
- Sections not exercised: a metric that needs judgment, a grader, held-out data, several variants, per-case regressions, a gain that comes from skipped work, two winners combined, long or parallel runs, instruction text as the thing optimised.

### Next
- Near-miss: the skill says "if the change is already known, just make it"; add that a change the person has already measured is reported as made, without relabelling it unconfirmed. One occurrence, not changed yet.
- Leftovers: say where the log and scratch scripts go and that they are named in the report (the run did name them) and not hidden from version control.
- A harder ordinary case: two contributors of similar size, one of whose fixes lands inside the spread, and a tempting gain that comes from skipping work the benchmark does not observe.
