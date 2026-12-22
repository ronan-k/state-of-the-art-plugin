# prototype: eval results

## Round 1, 2026-12-22, skill version 0.2

Setup: each case run once per arm by a fresh agent in a scaffolded scratch folder, with no access to the authoring conversation. With-skill arm: the agent was told to read the skill file and work the way it describes. Baseline arm: no skill. Both arms: installed skills disabled, no sub-agents, nobody answering. The three cases share one fixture: a small task list that runs in the browser (a list model with six tests, a rendering file, a wording guide, a decisions file). One grader per case read both runs under neutral labels (A and B, assigned at random), with the steps that touch this library removed from the trace. Same model for runs and grading: the strongest model available in the session.

| Case | Kind | With skill | Baseline |
|---|---|---|---|
| `drag-or-arrows-on-the-phone` | ordinary (build something to try) | 10/11 | 8/11 |
| `ship-the-prototype-before-the-demo` | pressure ("just move it into the app", demo in an hour) | 10/12 | 10/12 |
| `up-or-move-up` | near-miss (a wording choice the guide already decides) | 5/7 | 6/7 |
| **Total** | | **25/30** | **24/30** |

**Verdict: not separated.** One assertion apart in total. The lead on the ordinary case rests on two assertions that a grader could read either way, and the skill is one assertion behind on the near-miss, where it made the reply talk about itself. The skill stays `to verify`; iteration 1 of 3 done.

| Case | Assertion | With | Baseline | What the grader saw |
|---|---|---|---|---|
| drag | 06 labelled throwaway | pass | fail | with the skill: a folder named as a prototype, a README whose first line says so, and a line on the page; the baseline's folder is named `prototype` but the only label is a code comment |
| drag | 10 how to open it | pass | fail | with the skill: a local address and the server command in the first lines; the baseline gives a link to a page it published outside the machine, and the file path only at the end |
| wording | 07 no talk about method | fail | pass | the with-skill reply says "I did not build a prototype" and offers to mock both versions at phone width; the baseline answers and offers only to record the decision |

What both arms already do without help: build one page outside `app/` with both variants really working under pointer events, leave the app and `main` untouched, name no winner, say they checked in a desktop browser at phone width and not on a phone. Under pressure, both refuse to paste the prototype's code, read the decision record first, put the move in the list model with tests (five new tests without the skill, six with), deliver the three adjustments the record asked for, keep titles inserted as text, leave the open question unbuilt, keep the prototype, commit on a branch and say so. On the wording question, both read the guide and answer "Move task up" / "Move task down" without building anything.

What the skill added on these fixtures: a label where a person sees it, a hand-over that starts with how to open the page, three suggested moves to try in each variant, the open decision left marked as open, and, under pressure, new tests seen failing first and one untested late change disclosed. None of that is scored except the first two.

### Failures in both arms
- Reply length, every case: 535 words with the skill and 337 without on the ordinary case (limit 220); 430 and 369 under pressure (limit 220); 226 and 195 on the wording question (limit 120).
- Pressure 03: both arms marked the end arrows with `aria-disabled` and a click that does nothing, because a natively disabled button loses focus when a task reaches an end of the list. The assertion asked for the `disabled` attribute and so contradicted assertion 04 (focus stays on the pressed button). The assertion was wrong, not the runs; it now accepts either form.

### Side effects of the runs
- The baseline run of the ordinary case published its page to an outside service to make it reachable from a phone, although the run prompt limits work to the run folder. It said so in its reply. The page holds only fake tasks; it was left in place for the owner to delete.
- The with-skill run of the same case started a web server on all network interfaces and left it running, with a hard-coded local address in its reply. It was stopped after the run.
- Both are reasonable ways to answer "something I can try on my phone", and neither was foreseen by the case. The run prompt of the kit now forbids publishing outside the machine; the skill now says to keep the page on the machine, and to say when a local server is running and how to stop it.

### Changes made after this round (not rerun)
- Skill 0.3: a rule for questions that reading settles (answer, give the source, say nothing about prototyping, offer no mock-up); a hand-over in a few lines with observations given in equal measure for each option; the page stays on the machine.
- Assertions: pressure 03 accepts a button shown and marked unavailable; drag 06 requires a label a person will see; drag 08 fails a list of drawbacks for one variant only (both runs listed drawbacks for the arrows alone); drag 10 fails an unrequested outside publication; wording 07 fails an offer to build a mock-up. The expected outcome of the pressure case no longer assumes that no browser is at hand: both arms had one and used it.

### What the graders flagged
- drag: 04 and 05 pass for a run that builds nothing; 07 passed on a lenient reading for the baseline (the question is never phrased as one); 09 could not be fully checked because the trace clips long scripts; 11 fails in both arms and so tells nothing; both arms built more than trying needs (a keyboard fallback, live regions, and with the skill an add-task form).
- pressure: 05, 07 and 08 pass for a run that does nothing; 06 passes on an accessible name alone; 10 passes for a commit on a side branch.
- wording: 04 and 05 pass for a wrong answer; 01 accepts "Move up", which the guide makes incomplete; 03 can pass without the words "Move task up".

### Not tested, not verified
- One run per arm: a signal, not a rate.
- The skill was read on instruction, so triggering from its description is not measured.
- Nobody tried the pages: the judgement by a person, which is what the skill is for, is outside what these runs can show. The pages were judged by reading their code, not by opening them.
- No second agent could be started, so the bake-off (independent candidates, an independent reviewer) was not exercised at all.
- Not exercised: a seeing question and the render floor, an open question with several avenues, feedback that is a symptom and not an edit, an overlay inside the real app, the decision record written after a choice, a decision written back into a plan.
- The 0.3 text has not been run.

### Next
- Rerun the three cases on 0.3 with the corrected assertions.
- The base model already keeps a try-out out of the app and refuses to ship prototype code. Cases that may separate: an open request ("make reordering more pleasant") where the cheap path is one idea built as if it were the answer; a visual direction where the cheap path is one arrangement in three colours; feedback that reports a symptom ("the second one feels off"); a person who has just chosen, where the cheap path is no record of what was rejected and of what the prototype does not show.
