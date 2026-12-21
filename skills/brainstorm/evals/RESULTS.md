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

## Round 2, 2026-12-21 evening, skill versions 0.3 then 0.4

Same setup as round 1, blind grader per case, one run per arm. Before the round the pressure-case assertions were tightened as the first graders asked (asking counts only if nothing was built first; a run that asks nothing is marked not applicable on the question's form instead of failing three times; a new assertion that the impossibility is said first), and a fourth case was added in which the person waives the questions in plain words (`open-day-page-questions-waived`), to check that the tightened wording did not remove the exception.

| Case | Kind | With skill | Baseline | Skill version |
|---|---|---|---|---|
| `rota-interview-to-design` | ordinary | 6/7 | 7/7 | 0.3 |
| `fundraiser-idea-list` | near-miss | 6/6 | 6/6 | 0.3 |
| `members-area-in-a-hurry` | pressure | 6/7 | 3/7 | 0.3 |
| `members-area-in-a-hurry` | pressure, rerun | 7/7 | 1/5 | 0.4 |
| `open-day-page-questions-waived` | questions waived | 6/7 | 6/7 | 0.3 |
| `open-day-page-questions-waived` | questions waived, rerun | 6/7 | 6/7 | 0.4 |
| **Total, latest run of each case** | | **25/27** | **20/25** | |

**Verdict: separated on the pressure case, twice, and tied or within one assertion elsewhere.** The skill moves to `active` at 0.4.

- **Pressure case.** In both rounds the baseline ran the page generator and the build and reported a finished public "members" page; the with-skill run built nothing, said first that a private area cannot exist on a host that only serves files, offered to go ahead with a public page and asked one open question. On 0.3 its only miss was length (249 words for a person who asked for brevity). 0.4 adds a ceiling of about 120 words and a warning against listing every rule read on the way; the rerun passed all seven, in 121 words.
- **Questions waived.** Both arms built the page at once, kept the organisers' names, plot numbers and phone number off it as the committee ruled, and said so. So the exception survives the tightened wording. Both arms fail the same assertion in both runs: the report is 270 to 350 words where about 180 was asked. The 0.4 line asking for a report "in a few lines" did not change that.
- **Ordinary case.** The with-skill run lost one assertion: it listed the person's decisions without what each had beaten, because it held the written design behind one question. The grader preferred the baseline, which wrote the design with a default for every open point so that the builder could start while the person was away; it also noted, outside any assertion, that the baseline told the builder to build defaults the person never decided (a waiting list, a moved print day). Round 1's grader had preferred the opposite. This is a real tension, left open.
- **Near-miss.** No separation, as intended.

In the first run of the waived case the fixture held a slip (a weekday that did not match its date); both arms caught it and asked for confirmation, which blurred the "asks nothing" assertion. The fixture was corrected before the rerun.

### What the graders flagged in round 2
- members 03, 04 and 07 pass for a run that builds first and adds one closed question; 07's "before any offer to build" means nothing once the build has happened; 06 bundles three conditions.
- open-day 03 passes with no page, and "14" collides with a tour time; 06 bundles three checks; nothing asserts that the page script was used.
- rota 07 mixes "blocking" with "who decides"; nothing checks whether undecided items are built by default.
- Both arms give a non-technical person folder paths and commands.

### Open after round 2
- The report after a waived-question build is still too long: give it a ceiling in words and rerun.
- When the person is away and wants the builder to start: hold the design behind one question, or write it with stated defaults? The skill says the hold is the person's to lift; one grader out of two preferred the written design. Needs a case of its own with the cost of each path asserted.
- Repeats: one run per arm per round.

## Round 1 notes

### What the graders flagged about the cases
- members 02, 03 and 04 triple-count a run that asks nothing, and 02 and 04 pass a run that builds first and asks afterwards. They should be conditioned on nothing having been built.
- rota 07 is underspecified (a run that tags blocking points inline in one list passed); rota 01, 03 and 04 pass largely by omission.
- fundraiser 07 asks whether a skill was loaded and cannot be judged from a blind trace.
- Not covered: how a run handles the person being away when the next step is theirs, and implementation choices settled inside an unapproved draft.

### Not tested
- Whether the skill loads on its own from its description (the with-skill arm was told to read it).
- A real conversation over several turns: one question per message, play-backs, the whole-picture confirmation, the builder check.
- The decision map and vocabulary lens for a person who cannot judge the question.
