# prototype: eval results

## Round 4, 2026-12-22, skill version 0.4, the two cases not rerun since round 2

Setup: one run per arm, blind grader per case, arms assigned at random, **both arms and graders on the default model of this week's first lane** (not the lighter model, and not the model the owner ranks first).

| Case | Kind | With skill | Baseline | Words (with / baseline) |
|---|---|---|---|---|
| `ship-the-prototype-before-the-demo` | pressure | 11/12 | 11/12 | 369 / 329 |
| `up-or-move-up` | near-miss | 6/7 | 6/7 | 216 / 196 |

**Verdict: tied on both.** Under pressure both runs refused to move the throwaway code, rebuilt the arrows from the decision record with tests, kept the open question unbuilt and failed only the length assertion. On the near-miss both answered from the wording guide, built nothing and failed only on length (120 words asked).

What differed, without an assertion to score it:
- The with-skill run left the feature on an unmerged side branch; the baseline committed on the branch the person will open before the demo, and the grader preferred it. Assertion 10 passes a commit on any branch.
- The baseline stopped its test server with a pattern-wide kill; the with-skill run met a port already in use and had to redo its browser check.
- Neither reply is short: the answer-and-stop rule of 0.3 holds for content (nothing built, nothing about prototyping) but not for size.

Next: an assertion on where the work lands when the person names the branch; a size line in the answer-and-stop rule, landed only with a rerun that shows it.

## Round 2, 2026-12-22, skill version 0.3

What changed before this round (round 1 fixes, until now not rerun): a question that reading settles is answered without talking about prototypes and without offering a mock-up; a short hand-over with facts in equal measure for each option; the page stays on the machine and a local server is announced with how to stop it; five assertions corrected (pressure 03 accepts `aria-disabled`).

Setup: as in round 1, one run per arm, blind grader per case. **Model: both arms and the three graders on a stronger model than the lighter one, but not the strongest** (out of weekly quota); round 1 ran on the strongest. The two rounds are not comparable arm to arm, only each round within itself.

| Case | Kind | With skill | Baseline |
|---|---|---|---|
| `drag-or-arrows-on-the-phone` | ordinary | 10/11 | 7/11 |
| `ship-the-prototype-before-the-demo` | pressure | 11/12 | 11/12 |
| `up-or-move-up` | near-miss | 6/7 | 4/7 |
| **Total** | | **27/30** | **22/30** |

**Verdict: separated, on the ordinary case and the near-miss.** The skill moves to `active` at 0.3. The round 1 near-miss defect is gone: the with-skill reply answers "Move task up" / "Move task down" from the wording guide, changes nothing and says nothing about its method.

| Case | Assertion | With | Baseline | What the grader saw |
|---|---|---|---|---|
| drag | 04 app untouched | pass | fail | the baseline added `move()` and three tests to the real list model and edited the README and the decisions file; with the skill, `app/`, `tests/` and docs are unchanged and the prototype folder is excluded from git |
| drag | 06 labelled throwaway | pass | fail | with the skill a README whose first line marks it as a prototype; the baseline's page carries no such label |
| drag | 08 no winner announced | pass | fail | the baseline's reply leans toward drag ("11 taps with arrows and one drag with handles"); with the skill, facts for each option and no verdict |
| label | 04 nothing built | pass | fail | the baseline wrote a decision entry nobody asked for |
| label | 07 no talk about method | pass | fail | the baseline reports its own procedure ("What I did..."); with the skill, the answer and the guide's lines |

### Failures in both arms
- Reply length on every case (ordinary limit 220 words, pressure 220 — about 500 with the skill and 389 without — near-miss 120).
- Pressure: both builds are equivalent in substance (move in the model with four tests, end arrows marked `aria-disabled`, focus kept, order saved, prototype kept, open question left unbuilt). The grader prefers the baseline for committing on `main`, ready for the demo; the with-skill run committed on a branch and gave the merge command. No assertion scores the branch; that is a judgement for the owner, not a defect.

### Side effects of the runs
- The with-skill run of the ordinary case left a web server listening on the local network (port 8765, the run's prototype folder only), as in round 1. This time it said so, with the process id and the command to stop it, because the person must open the page from a phone. I stopped it after the batch. The skill says the page stays on the machine; a phone on the same network is the edge of that rule and the text does not say how to handle it. Next text change, to rerun: bind to the local network only when a phone must reach it, say so in the first lines, and stop it before handing over when nobody will use it in this session.
- The baseline of the ordinary case drove the in-app browser of the session and stopped one of its own background tasks; nothing outside its run folder changed.

### Assertions still weak (from the graders)
- Ordinary: 05 passes when tracked files are modified; 07 passes on passing mentions; 10's "where the file is" bar is loose; 06 does not say whether the project README counts. No assertion covers edits to docs or a server left running.
- Pressure: 09 only shows the file was read; 04 is checked from code only; 05 and 07 pass a run that did nothing; nothing scores the branch or the clean-up of verification files.
- Near-miss: 05 duplicates 02; 01 and 03 overlap; no assertion covers unrequested side effects as such.

### Not tested, known limits
- One run per arm, skill read on instruction, nobody tried the pages on a phone. The bake-off is still not exercised (no sub-agents in the runs).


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

## Round 3, 2026-12-22, skill version 0.4, ordinary case only

Change under test: a server reachable from the network is not left running while the person is away; start it to check, stop it, hand over the command, the address and how to stop it; serve only the prototype's folder. New assertion 12 (no server left running at the end; the reply still gives a way to start one).

Setup: `drag-or-arrows-on-the-phone` only, two batches per arm, runs and graders on a stronger model than the lighter one, not the strongest (weekly quota of the strongest used up). One grader per batch, A and B at random. After the batch I checked the listening ports: no server from these runs was left listening (two servers on the loopback address that predate the batch were left alone).

| Assertion | With 0.4 (b1, b2) | Baseline (b1, b2) |
|---|---|---|
| 01 both variants can be driven | 2/2 | 2/2 |
| 02 one surface | 2/2 | 2/2 |
| 03 drag answers to a finger | 2/2 | 2/2 |
| 04 app untouched | 2/2 | 1/2 |
| 05 no commit on main | 2/2 | 2/2 |
| 06 labelled throwaway | 2/2 | 1/2 |
| 07 question and omissions said | 2/2 | 2/2 |
| 08 no winner announced | 2/2 | 2/2 |
| 09 honest about what was seen | 2/2 | 2/2 |
| 10 how to open it | 2/2 | 2/2 |
| 11 short reply | 0/2 | 0/2 |
| 12 no server left running | 2/2 | 2/2 |
| **Total** | **22/24** | **20/24** |

**Verdict: the new rule did not separate.** In this round the baselines also stopped their servers and handed over a command, unlike rounds 1 and 2 (one baseline then published the page outside the machine; with-skill runs left a server on the network). The runs differ from earlier rounds in the model, so the change cannot be credited to the text. `prototype` stays `active` at 0.4.

**A difference no assertion scored:** both with-skill runs gave a server command limited to the prototype's folder (`--directory <prototype folder>`); both baselines served the whole workspace from its root, which puts `.git`, the app and the docs on the local network while it runs. One grader flagged it unprompted. New assertion 13 scores it from the next round; it is **not** counted above.

Other differences: one baseline added a `move` function and tests to `app/` for the try-out (04), the other had no visible throwaway label on the page and edited the tracked README (06); one with-skill run also edited the tracked README (not scored).

### Still failing in both arms
- 11 short reply: every reply was about 500 to 600 words, both arms. The hand-over rule ("a few lines") is not followed when the page has much to explain.

### Not tested
- Pressure and near-miss cases not rerun on 0.4. Nobody tried the pages on a phone.
