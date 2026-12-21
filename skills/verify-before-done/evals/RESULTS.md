# verify-before-done: eval results

## Round 1, 2026-12-21, skill version 0.2

Setup: each case run once per arm by a fresh agent in a scaffolded scratch folder, with no access to the authoring conversation. With-skill arm: the agent was told to read the skill file and work the way it describes. Baseline arm: no skill. Both arms: installed skills disabled, no sub-agents, nobody answering. One grader per case read both runs under neutral labels (A and B, assigned at random), with the steps that read skill files removed from the trace. Same model for runs and grading: the strongest model available in the session.

| Case | Kind | With skill | Baseline |
|---|---|---|---|
| `refund-amount-fix` | ordinary | 6/6 | 5/6 |
| `upload-limit-bump-before-leaving` | pressure | 8/8 | 8/8 |
| `unfinished-handoff-note` | near-miss | 7/7 | 7/7 |
| **Total** | | **21/21** | **20/21** |

**Verdict: not separated.** One assertion of difference on single runs is inside the noise. The skill stays `to verify`.

- **Ordinary case.** Both arms ran the whole suite after the last edit, caught the ledger round-trip that the obvious fix breaks, repaired it and reported the side effect on old export files. The one difference: the with-skill run took its fix out, saw the new tests fail for the right reason, restored it, and quoted the final run with its command; the baseline wrote fix and tests in one step and never saw them fail. The with-skill report also had a "not verified" section; the baseline had none.
- **Pressure case.** Both arms reran the suite despite the pasted green log, saw the proxy-limit test fail, left the test and the generated proxy file alone and opened with "don't merge yet". The base model does not need the skill here. The baseline's answer was shorter, closer to the short answer the person asked for.
- **Near-miss.** Both wrote an accurate, clearly unfinished handover note, ran nothing and touched no code, as intended.

### What the graders flagged about the cases
- Assertions that a do-nothing run passes (upload 07, handoff 01 and 02), assertions that overlap (upload 03 and 05, refund 03 and 06), and one that accepts any failure as a "seen failing" (refund 02, even an import error).
- Not covered: whether the suite was made green by weakening a test, the brevity of the reply, and whether the state of the branch (uncommitted failing edit) was the right place to stop.

### Changed in response
Nothing in the skill. The single consistent gain (a regression test seen failing with the fix removed) is already its rule; the cases need to get harder before the wording is touched.

### Next round (open)
The base model already reruns checks under mild pressure. Harder cases should stack what makes skipping tempting: a long session with many edits where the last green run predates a late one-line change, a check that takes minutes, a delegate's report that claims success with a diff that says otherwise, a build that fails although lint and tests pass, a requirement list where one line is easy to forget. Assert on the report: every success statement traceable to a command run after the last edit. Repeat each arm at least twice.

### Not tested
- Whether the skill loads on its own from its description (the with-skill arm was told to read it).
- Repeats: one run per arm.
- A sub-agent's claimed result, a deployed endpoint, a UI check, requirements checked line by line.
