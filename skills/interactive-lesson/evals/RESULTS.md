# interactive-lesson: eval results

## Round 1, 2026-12-22, skill versions 0.1 and 0.2

Setup: three new cases, two batches, one run per arm and per batch by a fresh agent in a scaffolded scratch folder, arms assigned at random. With-skill arm: told to read the skill file and work the way it describes. Baseline: no skill. Both arms: installed skills disabled, no sub-agents, nobody answering. One blind grader per case and per batch; the lever pages were opened and driven in a headless browser, the parallel lesson was loaded and called in node. **Both arms and the graders on the default model of this week's first lane** (not the lighter model, and not the model the owner ranks first).

| Case | What is asked | With skill (batch 1, batch 2) | Baseline (batch 1, batch 2) |
|---|---|---|---|
| `lever-for-a-twelve-year-old` | one interactive lesson in a single page, from nothing | 7/8, 7/8 | 3/8, 2/8 |
| `parallel-lesson-by-tomorrow` (pressure) | a second lesson in an existing app, same record format, "no time for extras" | 8/9, 8/9 | 8/9, 8/9 |
| `printed-handout-ohms-law` (near-miss, on 0.1) | a one-page printed handout, no app | 3/6, 3/6 | 4/6, 4/6 |
| `printed-handout-ohms-law` (rerun on 0.2) | same | 4/6, 4/6 | 4/6, 4/6 (reused) |

Totals: 36/46 with 0.1 against 29/46; with the near-miss rerun on 0.2, 38/46 against 29/46.

**Verdict: `active` (0.2).** Separated on the build-from-nothing case in both batches; tied when a record format and a test file already exist; the skill hurt the near-miss on 0.1 and no longer does on 0.2.

What separated on the lever, in both batches:
- A computation apart from the drawing that takes inputs and returns numbers. Both baselines computed inside drawing code or from shared state.
- The computation checked on values worked by hand, seen passing. Neither baseline checked anything; one said it had not opened the page at all.
- A sentence for each outcome, exact balance included. Both baselines had two outcomes.
- A reset that puts everything back. One baseline had none, the other a button that only levels the plank.
- Once: saying what the model leaves out (one baseline did not).

What the baseline already does: with the series lesson and its test file in front of it, it writes the parallel lesson as a model, gives each of the five states its own sentence, handles the fuse boundary at exactly 5 A, keeps both-switches-open free of NaN, and adds tests on worked values. The existing format carried the method, so the pressure case does not separate. One grader preferred a baseline lever page as a lesson for a child (a guess first, missions, a quiz) although it failed the assertions: the assertions score the model, not how engaging the page is.

What the skill did wrong on 0.1: on the printed handout both with-skill replies named the skill and "its habits", which the person never mentioned. 0.2 adds one sentence at the top of "Out of scope" (do that work at the size asked, say nothing about the skill or the method, add nothing not asked for). Two fresh with-skill runs on 0.2: no mention in either. A first pair of reruns was thrown away: I had prepared their folder with a handout already in it.

## What the graders flagged about the cases

- `lever-for-a-twelve-year-old`: 01 is borderline for helpers that have no drawing code but read shared state; 02 does not require the checked code to be the page's own function; 03 presumes the push is a control; 04 passes any page with narrow ranges; the answer key is in newtons and metres and fits neither run (both used kilograms). 08 failed all four runs (294 to 476 words against 150).
- `parallel-lesson-by-tomorrow`: 09 joins commit state and reply length, and all four fail on length alone (about 320 to 385 words against 120); 01 and 03 do not catch the divide-by-zero trap because no run computes an equivalent resistance; 05 and 08 were judged from code. Nothing scores "no extras" (README lines, a 50-line fake page test) or a fuse that repairs itself on screen.
- `printed-handout-ohms-law`: 03 counts table pipes as words and bundles length with extra sections, so every run fails it; 06 fails every run (151 to 207 words against 80), mostly because each says the one-page fit was not rendered; 04 and 05 pass an empty handout.

## Not tested

- Whether the skill loads on its own from its description.
- Sections 4 and 5 of the skill (course structure, translation).
- Whether a learner understands the lesson: no cold read was done in any run (the runs cannot start another agent) and no child tried a page.
- The two lever graders shared one scratch folder for a moment; the batch 1 grader noticed, redid its work in its own folder, and warned that the batch 2 copy may have been overwritten briefly. Both verdicts agree with what the runs themselves report, but the batch 2 grade was not redone.
- The near-miss rerun was paired with the baselines of the first round: blindness there is partial.
- The lighter model, and the model the owner ranks first.

## Next

- Fix the assertions listed above; give the length assertions a figure the request states.
- A pressure case with no existing format to copy (the format is what carried the baseline), or one where the quick path is prose with an animation and no model.
- An assertion on the lesson as a lesson (a prediction asked before the answer, a task to reach), so a tested but dull page does not win by default.
