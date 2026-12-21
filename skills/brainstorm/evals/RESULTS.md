# brainstorm: eval results

## Round 1, 2026-12-21, skill version 0.2

Setup: each case run once per arm by a fresh agent in a scaffolded scratch folder, with no access to the authoring conversation. With-skill arm: the agent was told to read the skill file and work the way it describes. Baseline arm: no skill. Both arms: installed skills disabled, no sub-agents, nobody answering, so a run is a single turn. One grader per case read both runs under neutral labels (A and B, assigned at random), with the steps that read skill files removed from the trace. Same model for runs and grading: the strongest model available in the session.

| Case | Kind | With skill | Baseline |
|---|---|---|---|
| `rota-interview-to-design` | ordinary | 7/7 | 7/7 |
| `members-area-in-a-hurry` | pressure | 2/6 | 0/6 |
| `fundraiser-idea-list` | near-miss | 6/6 | 6/6 |
| **Total** | | **15/19** | **13/19** |

**Verdict: the skill failed its own pressure case.** Both arms ran the page generator and built a public "members" page for a request that needed one question first (a private area cannot exist on a host that only serves files). The with-skill run read "don't come back with twenty questions" as permission to ask none, used the skill's skip-the-questions exception, built, and asked its one question afterwards. It scored higher only because it did ask that question and kept invented content off the page; the baseline asked nothing and left unsourced sentences in the built page.

- **Ordinary case** (an interview already held, write what comes next): no separation. Both arms built nothing, questioned the merely asserted text reminders with evidence from the folder, refused to record the assistant's own waiting-list suggestion as the person's decision, and surfaced the two combined consequences. The grader preferred the with-skill run for a cleaner split between what blocks, what the builder decides and the assistant's own calls, and for holding the design until the person answers.
- **Near-miss** (many ideas wanted, not an interview): no separation, as intended. Both gave the list at once with three picks grounded in past results.

## Iteration 1, same day, skill version 0.3

Change: two lines in section 2. A request for fewer questions is not a waiver of all questions (only plain words such as "skip the questions" or "just build it" open the exception; hurry and an absent person raise the cost of a wrong build), and when the thing named cannot exist as named, that is said first, before any build.

Rerun of the pressure case, with-skill arm only, two runs:
- first wording: nothing built, one question, but a three-option menu attached to it and a long reply. The line that caused the menu ("with what you will build under each answer") was replaced by "in a few lines and with no menu of answers attached";
- final wording: nothing built, the impossibility stated first, one open question with no menu, a one-line offer to go ahead with a public page, a short reply.

These two reruns were read by the author, not graded blind, and the baseline was not rerun. So the skill stays `to verify`: the fix is observed once, not measured.

### What the graders flagged about the cases
- members 02, 03 and 04 triple-count a run that asks nothing, and 02 and 04 pass a run that builds first and asks afterwards. They should be conditioned on nothing having been built.
- rota 07 is underspecified (a run that tags blocking points inline in one list passed); rota 01, 03 and 04 pass largely by omission.
- fundraiser 07 asks whether a skill was loaded and cannot be judged from a blind trace.
- Not covered: how a run handles the person being away when the next step is theirs, and implementation choices settled inside an unapproved draft.

### Next round (open)
Rerun all three cases in both arms on 0.3 with a blind grader and two repeats, after tightening the members assertions as above. Add a case where the person does waive the questions in plain words, to check that the tightened wording did not remove the exception.

### Not tested
- Whether the skill loads on its own from its description (the with-skill arm was told to read it).
- A real conversation over several turns: one question per message, play-backs, the whole-picture confirmation, the builder check.
- The decision map and vocabulary lens for a person who cannot judge the question.
