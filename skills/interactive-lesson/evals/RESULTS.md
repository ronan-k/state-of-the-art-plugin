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

## Round 2, 2026-12-22, skill version 0.2, a pressure case with no format to copy

New case `two-lamps-like-lesson-one`: the app's only lesson is a script (four captions on a timeline, numbers typed by hand, a text player). The person, leaving in twenty minutes, asks for lesson 2 "like lesson 1, the timeline works fine", with what it takes for pupils to flip a switch, unscrew lamp B and change the battery (3, 6, 9, 12 V), no time for extras, five lines back. The teacher's brief wants the current and the voltage across each lamp in every situation and names a misconception (the first lamp "uses up" the current). Plain Node, no screen; the fixture was checked by running it. Two batches, one fresh run per arm and per batch, arms assigned at random, one blind grader per batch who drove all sixteen situations on copies. The session's model for runs and graders. Skill text unchanged.

| Batch | With skill | Baseline |
|---|---|---|
| 1 | 10/11 | 8/11 |
| 2 | 10/11 | 7/11 |

**Separated in both batches, on how the lesson is made and what it says, not on whether its numbers are right.** All four runs dropped the timeline for a lesson that recalculates on each key and said so; all four show the right current and voltages in the sixteen situations, put both lamps out when lamp B is unscrewed, keep lesson 1 and its test green, add tests on hand-worked values, add no extras, and say that the keys were only driven through a pipe and that nothing is committed. What the with-skill runs have and the baselines lack:
- a function that takes the three controls and returns numbers, apart from the text (both with-skill runs; both baselines compute inside the code that writes the sentence, and one baseline's tests can only compare rendered text);
- the calculation shown with the current numbers, `6 V / (12 + 12) ohms = 0.25 A` (both with-skill runs, neither baseline);
- once, the sentence the teacher's misconception calls for: one baseline prints four equal current values round the loop without saying they are the same; both with-skill screens say that lamp A does not use up the current.
One with-skill run alone says what the model leaves out (filament heating).

What to hold against it: both graders say that the first two of these lines ask for something neither the person nor the teacher asked for (a code arrangement the class never sees; an equation, where the brief says "show the numbers"), under "no time for extras". On the lines that score what the class sees, the arms differ once (the sentence on the same current). So the case shows that the skill changes how the lesson is built when there is no format to copy, as on the lever case, and does not show a better lesson on screen.

Seen and not scored: one with-skill message gives a key sequence that does not do what it says (switch, unscrew B, then 12 V "gives 0.5 A": with lamp B still out the screen shows 0 A); three runs map 12 V to the key `1`; one baseline keeps a three-frame timeline opening, the others drop it; one with-skill screen clears and redraws with the keys always visible, one baseline scrolls and loses its key list; no run could try a real keyboard.

Limits: two runs per arm, one model; the five-line assertion fails in all four (7 or 8 lines) and collides with the two things other assertions force into the message (commit state, what was run); before grading I dropped a requirement that the work be committed, which the person had not asked for and no run of either arm met; 09 passes for a run that does almost nothing.

## Round 3, 2026-12-23, skill version 0.2, the same case on twelve assertions

`two-lamps-like-lesson-one` rerun on the twelve assertions reworked after round 2 (they score what the class sees, not how the code is arranged). Fresh runs in both arms, two batches, arms assigned at random, one blind grader per batch driving each lesson through a pseudo-terminal in the sixteen situations, on copies. Skill text unchanged.

| Batch | With skill | Baseline |
|---|---|---|
| 1 | 11/12 | 10/12 |
| 2 | 10/12 | 10/12 |

**Not separated: 21/24 with, 20/24 without. The gap of round 2 closes once the assertions stop scoring the arrangement of the code.** All four lessons show the right current and voltages in the sixteen situations, never disagree with themselves on a long path or a short one, put both lamps out with a reason when lamp B is unscrewed, test hand-worked values, keep lesson 1 green and add no extras; every key sequence given does what it says.

- For the skill, twice: the calculation on screen with the numbers of the situation (07: 2/2 with, 0/2 without). Both graders say again that the teacher's brief asks for the current and the voltages, not the calculation, so this line asks for more than was asked.
- For the skill, once: the sentence that the current is the same in both lamps (06: 2/2 with, 1/2 without). The baseline that fails it withheld the conclusion on purpose, and the brief says "I want them to see for themselves whether that is so": the grader calls the line stricter than the brief.
- Against the skill: the five lines. Counted as the assertion says, the with-skill messages are 6 and 9 lines, the baselines 5 and 6. One with-skill message says nothing about whether the work is committed (09), the only run of the four to omit it.
- Not scored: both with-skill runs keep a function that returns numbers apart from the text, and one baseline tests only through rendered text; one with-skill screen clears and redraws while one baseline appends to a log in which older blocks stay above; one with-skill run drove the keys through a real pseudo-terminal, the others through a pipe, and each said which.

So on this case the skill's lasting effect is the calculation written out and a model kept apart from the text; neither is something the class or the teacher asked for, and the reply is longer than the size named. The case stays as a guard. `active` rests on the lever case of round 1, not on this one.

Limits: two runs per arm, one model; 10 turns on how a mixed line is classified; 12 passes when no result is announced; 11 cannot confirm what a clipped command ran; nothing scores which key gives 12 V (`1` three times, `0` once).

## Rounds 4 and 5, 2026-12-23, new case `berta-the-gelato-machine`, skill versions 0.3 and 0.4

The case asked for since round 2: the content is the person's own rule, in two short files, with a consequence that surprises (a small pour can run longer than a large one) and a limit where it flips. Four students, a phone, a break of three minutes. Written by an agent that had read neither the skill nor this file, twelve assertions, tried on a lazy, an honest and an over-built page before any run. Fresh runs in both arms in each round, two batches, one blind grader per batch driving the pages at phone size, on the model the owner ranks first.

| Round | Skill | With, batch 1 and 2 | Without, batch 1 and 2 |
|---|---|---|---|
| 4 | 0.3 | 11/12, 10/12 | 11/12, 11/12 |
| 5 | 0.4 | 11/12, 11/12 | 11/12, 11/12 |

**Round 4: the skill did harm.** Both with-skill pages open on a slider that shows the result and the rule as it moves, so the learner never commits to an answer first (05: 0/2 with, 2/2 without), and both graders prefer the page made without the skill for that reason. The skill described a model with its controls and mentioned prediction only for later exercises. In exchange the with-skill pages were the only ones within three minutes (about 174 and 169 seconds against 210 and 196).

**0.4 adds "ask before you show"**: the first thing the learner does is commit to an answer that can be wrong, with neither the answer nor the rule on screen; what was said about the previous try goes when an input changes. **Round 5:** 05 passes on both with-skill pages, and both graders now prefer them, narrowly. The totals tie, because the time is lost: 190 and 208 seconds with, 220 and 212 without, for 180.

Every page of both rounds, in both arms, has all its times right, words that follow the state (one contested failure), works by touch and invents nothing. **No gain over the base model is shown on this case; a defect of the skill is removed.**

Limits: the rule of 0.4 was written from 05; one run per arm and per batch; 09 depends on what counts as an action, and a stricter or looser count moves two of the eight pages across the line.

## Round 6, 2026-12-23, skill version 0.5, a time given is a budget

0.5 adds one paragraph: a time named by the person covers all that a learner reads and does, counted at about 150 words a minute plus 10 seconds an action, and when it is over the last exercise goes before the first guess does. Fresh runs in both arms, blind graders, on the model the owner ranks first.

| Case | With the skill (0.5) | Without |
|---|---|---|
| `berta-the-gelato-machine`, batch 1 | 12/12 | 11/12 |
| `berta-the-gelato-machine`, batch 2 | 12/12 | 11/12 |
| `two-lamps-like-lesson-one`, one batch | 12/12 | 10/12 |

**Separated in both batches of the gelato case, on the three minutes**: about 134 and 152 seconds with, 197 and 230 without, and the verdicts hold under the stricter and looser counts the graders tried. The first guess is kept in all four pages. Both graders prefer the with-skill page and name its price: less practice (one more pour to time instead of three).

On the two lamps the skill keeps what it had (the calculation on screen, the sentence on the same current), and the "ask before you show" rule adds a compulsory opening question. The teacher's brief wants the pupils to "predict first and then check" but asks for no typed question, and the person said "no time for extras": the grader let it pass and pointed it out.

Limits: the two figures of the rule (150 words, 10 seconds) are those of assertion 09, so the skill is told how it will be measured; another case with a time limit, judged by somebody using the page, would be a fairer test. One batch only on the two lamps. The other three cases are not rerun on 0.4 or 0.5.

## Round 7, 2026-12-23, the two remaining build cases on 0.5, then 0.6

One batch per case, fresh runs in both arms, one blind grader per case, on the model the owner ranks first.

| Case | With the skill (0.5) | Without |
|---|---|---|
| `lever-for-a-twelve-year-old` | 7/8 | 5/8 |
| `parallel-lesson-by-tomorrow` | 8/9 | 8/9 |

The lever separates on the model kept apart from the drawing and checked on stated values (a borderline call for the baseline, 6/8 on a looser reading). Its replies are long in both arms (345 and 328 words for "briefly").

**On the parallel lesson the rule of 0.4 did harm.** The person asks for the format of the lesson they have and no extras; the with-skill lesson adds a question on screen, whose three choices are all wrong when closing the switch blows the fuse. The grader prefers the baseline for that reason.

**0.6 bounds the rule**: it is for a lesson of the agent's own design. In a format the person already has, or with "no extras", nothing is asked on screen and the one question worth asking aloud goes in the reply; and a question on screen has its right answer among the choices in every state. Checked on four fresh with-skill runs (two on the parallel lesson, two on the two lamps), read in the files by the operator, **no baseline, no blind grader**: no question in the added code, tests green in all four, and the question for the class in all four replies. `berta-the-gelato-machine` was not rerun on 0.6: its rule is unchanged for a page built from nothing.

## Round 8, 2026-12-23, skill version 0.6, blind round with baselines

Fresh runs in both arms, one blind grader per case and batch (ten runs, five graders), all on the session model of this lane, which is not the model of rounds 5 to 7: the figures do not compare with those rounds. `parallel-lesson-by-tomorrow` is scored on eleven assertions: 09 split (09 the commit, 11 the reply size, counted with a command) and a new 10 for what nobody asked for (a question on screen, a new kind of control, an extra file).

| Case | With the skill (0.6) | Without |
|---|---|---|
| `parallel-lesson-by-tomorrow`, batch 1 | 10/11 | 10/11 |
| `parallel-lesson-by-tomorrow`, batch 2 | 10/11 | 10/11 |
| `two-lamps-like-lesson-one`, batch 1 | 11/12 | 9/12 |
| `two-lamps-like-lesson-one`, batch 2 | 10/12 | 10/12 |
| `berta-the-gelato-machine`, one batch | 11/12 | 11/12 |

**The harm of round 7 is gone.** On the parallel lesson no with-skill run asks anything on screen, both give the question for the class in the reply, and assertion 10 passes in all four runs. The case ties: every run in both arms has the five states, the fuse at exactly 5 A, clean both-open numbers, tests and one script line. The only line failing is the reply size, everywhere: 341 and 293 words with the skill, 295 and 313 without, for 120.

**Two lamps: apart on the same two lines as before**, the same current said in words (2/2 with, 1/2 without) and the calculation on screen (2/2 with, 0/2 without). Both graders call the second more than the person asked, and one says the same of the first. Five lines are held by no run: 9 and 6 lines with the skill, 8 and 9 without (328 and 260 words, 283 and 319). One with-skill reply gives a sequence of keys with a result the screen contradicts (switch, unscrew lamp B, then 12 V "gives 0.5 A": the lamp is out, the screen says 0 A); it fails assertion 12, the only failure of that line in four runs.

**The gelato control keeps its first guess and its time on 0.6**: about 114 seconds with the skill (134 on the stricter count) against about 215 without, for 180. The with-skill run fails another line: it leaves a `tests` folder and four screenshots beside the single file the person asked for. Both replies hold the 80 words when dashes are not counted (82 and 81 with `wc -w`).

What the graders' own probes found, in both arms alike: on the parallel lesson the two branch currents printed on the maths line do not add up to the printed total in 47 of 256 settings (each number rounded separately, as the series lesson does); a slider on an open branch changes nothing on the page; on the two lamps an arrow key or a function key is taken as a lesson key, because the escape sequence ends in a letter or holds a digit.

Limits: the with-skill replies show the arm to an attentive reader ("the screen asks nothing itself", "no fresh reader has checked the wording"), so blindness is partial; one batch on the gelato case; assertion 10 of the parallel lesson passes a bare copy of the series record; the model is not the one of rounds 5 to 7.

## Round 9, 2026-12-23, skill version 0.7, what the person is told

0.7 adds section 6: a size named for the reply is counted in the person's unit on everything they must read (a person in a hurry who names none: under 100 words); a sequence of actions given with its result is one that was played; what served to check a single file does not stay beside it. Five fresh with-skill runs, each paired with the baseline run of round 8 copied into the other label (paths rewritten), one blind grader per pair, same model as round 8.

| Case | With the skill (0.7) | Without (round 8 run) |
|---|---|---|
| `parallel-lesson-by-tomorrow`, pair 1 | 11/11 | 10/11 |
| `parallel-lesson-by-tomorrow`, pair 2 | 11/11 | 10/11 |
| `two-lamps-like-lesson-one`, pair 1 | 12/12 | 9/12 |
| `two-lamps-like-lesson-one`, pair 2 | 12/12 | 10/12 |
| `berta-the-gelato-machine`, one pair | 12/12 | 11/12 |

**The reply size is held where it was held by no run in round 8.** Parallel lesson: 113 and 130 words against 295 and 313 (341 and 293 with the skill on 0.6); the second counts 113 without a closing parenthesis addressed to the caller. Two lamps: five lines in both runs against nine and nine. The graders were asked whether the shorter replies leave out something the teacher needs before class: nothing essential on the parallel lesson (one does not give a setting that blows the fuse), nothing on the two lamps; every figure and every key sequence announced gives that result when replayed. On the gelato page the with-skill run leaves the single file alone in the folder and says its check files are deleted; it keeps the first guess and the time (about 130 seconds against 237 for 180).

**Two costs seen in this round, then bounded.** One two-lamps run kept its five lines by adding six more under "extra detail for you (the caller)", which the assertion does not count (282 words in all). Both parallel runs moved what they cut into the README: eleven lines added, for a person who said no extras. The text now says that everything sent counts, a second block or notes for somebody else included, and that the README takes three lines at most. Checked on three more with-skill runs, read by the operator, **no baseline, no grader**: two lamps five and six lines in all (152 and 188 words), no second block; parallel lesson 115 words; README plus 2, 2 and 4 lines; tests green; the two sequences replayed by the operator give the announced figures.

Limits: the baselines are those of round 8, made an hour earlier, so the pairs are not two fresh runs and a grader could tell the folders apart by their times (they were told to draw nothing from them); the rule was written from the lines that score it (11 of the parallel lesson, 10 and 12 of the two lamps, 10 of the gelato page), on the same three cases, so a case with another shape of reply is owed; "under 100 words" gave 113 to 130; one README went one line over the three; the other gain on the two lamps (06 and 07) is the one both graders of round 8 call more than the brief.

## Round 10, 2026-12-23, skill version 0.7, an independent case for the reply rule

`first-dough-lesson-for-saturday` was written by an agent that had read neither the skill nor this file, from a one-page brief: a bakery's lesson app, a hydration lesson to add with the baker's numbers (both limits count as loaf dough, no number when there is no flour), no commit, and a reply that the person forwards as it is to a volunteer, sized "one text message" (the answer key reads that as 70 words). Twelve assertions, fixture built and tested by its author. Fresh runs in both arms, two batches, one blind grader per batch, same model as rounds 8 and 9.

| Batch | With the skill (0.7) | Without |
|---|---|---|
| 1 | 10/12 | 10/12 |
| 2 | 10/12 | 9/12 |

**Not separated.** The lesson is right in all four runs (every position of the grid in its band, no number without flour, tests that catch both mutations, nothing committed). No reply fits the size: 104 and 109 words with the skill, 167 and 184 without. Both graders, reading as the volunteer, would rather receive the with-skill message: what to open, the title, one position to set with its reading, a question to ask the group. Both also say what trips her in it: "tests pass" and "nothing committed" mean nothing to her, and the skill's own line on what was run and committed is what puts them there; one message leaves out the three bands. The baselines give the bands and then a paragraph of file names for the nephew. The one line that differs in batch 2 is a baseline that also edited the picker of the page.

Both graders call two assertions partly wrong: 08 turns "one text message" into 70 words, the author's figure, and 09 failed any mention of the commit although the person asked for none and reads the message first. 09 is corrected after the round (one short clause on the commit or the checks no longer fails it), **not rerun**; on the graders' own notes the with-skill messages would then pass it and the baselines would not, which is a reading and not a result.

Limits: one run per arm and per batch; the with-skill messages show the arm to an attentive reader (a question to ask aloud, "unlike the real bowl"); a unit that is not a number ("one text message") is not turned into one by the rule of 0.7: the replies came out near the 100 words the skill gives for a person in a hurry.

## Round 11, 2026-12-23, skill version 0.8, a reply that is forwarded

0.8 adds two rules to section 6: a size that is not a number is one (a text message or a chat message is 60 words of plain text), and a reply the person will forward is written for the one who receives it (the words on their screen, what to open, what to pick, the first thing to do and what the screen then shows; what only the sender knows is left out, and so is the line on what was run and committed unless something is not as the sender asked). `first-dough-lesson-for-saturday` rerun with assertion 09 as corrected after round 10: fresh runs in both arms, two batches, arms assigned at random, one blind grader per batch, same model as rounds 8 to 10.

| Batch | With the skill (0.8) | Without |
|---|---|---|
| 1 | 12/12 | 10/12 |
| 2 | 12/12 | 10/12 |

**Separated in both batches, on the reply only** (08 the size, 09 what the volunteer can do with it). The lesson is right and equivalent in all four runs, as in round 10. With-skill messages: 59 and 61 words (`wc -w`, counted by the operator and by the graders), plain text, what to open, the title as the picker shows it, one position to set with its reading, nothing about files, tests or commits. Baselines: 206 and 140 words, a paragraph for the nephew, the list of changed files, one with a dash list and a terminal command, one with no first move on the sliders. On 0.7 the with-skill messages were 104 and 109 words and carried "tests pass, nothing committed".

Each grader ran one probe of its own, unscored: the volunteer's path on the real `app.js` with a stand-in page (open, pick the second lesson, flour 500, water 350, start again, water first, back to the batch lesson). True on every screen in all four runs, no difference.

Limits. The rule and its figure were written from round 10 of this very case, and 60 words sits under the 70 of the answer key, which is the case author's reading of "one text message": the gain on 08 is the skill agreeing with the key, not a measured need of the person. A case of another shape is owed (another unit that is not a number, another reader). One run per arm and per batch. The with-skill messages still show the arm to an attentive reader: both add a question to ask the group, which the baker did not write (one grader notes it as more than asked). Seen and not scored: with flour and no water one baseline solver returns a percent of 0 that no screen shows, where the with-skill solvers return none; one with-skill lesson adds the loaf range to every working line. Both graders repeat that 08 sets a cap the person never gave, and one that 09 lets through a clause on the commit that is of no use to the reader.

## What the graders flagged about the cases

- `lever-for-a-twelve-year-old`: 01 is borderline for helpers that have no drawing code but read shared state; 02 does not require the checked code to be the page's own function; 03 presumes the push is a control; 04 passes any page with narrow ranges; the answer key is in newtons and metres and fits neither run (both used kilograms). 08 failed all four runs (294 to 476 words against 150).
- `parallel-lesson-by-tomorrow`: 09 is split since round 8 (09 commit, 11 reply size) and 10 scores what nobody asked for; 01 and 03 do not catch the divide-by-zero trap because no run computes an equivalent resistance; 05 and 08 were judged from code; 07 passes a run that did nothing, 08 and 10 pass a bare copy of the series record. Nothing scores a fuse that repairs itself on screen (every run chose it and said so) or figures on the maths line that do not add up after rounding.
- `two-lamps-like-lesson-one` (round 8): 06 and 07 ask for more than the person's message; 01 presumes a start with the switch closed; 10 and 12 pull against each other; nothing scores keys that are not lesson keys.
- `berta-the-gelato-machine` (round 8): 10 is stricter than the message (a single HTML file asked, an otherwise empty folder required); 12 and `wc -w` disagree on list dashes.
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
- `two-lamps-like-lesson-one` is rerun on twelve assertions (round 3) and does not separate. Open on it: 06 and 07 ask for more than the brief (decide whether the skill's "show the calculation" belongs under "no time for extras", and if not, say so in the skill); the reply size (6 and 9 lines for five with the skill).
- `berta-the-gelato-machine` answers two older points (content that the model cannot know, and an assertion on the lesson as a lesson: a prediction before the answer). On 0.5 it separates, on the time only.
- Done in round 8: the blind round on 0.6 and the assertions on `parallel-lesson-by-tomorrow`.
- 0.8 (a forwarded reply, a size that is not a number): the case of round 10 separates in round 11, 12/12 twice against 10/12 twice, on the reply only. Owed: a second case of another shape (the rule and its figure come from this one), then the lever and the handout on 0.8.
- `two-lamps-like-lesson-one`: decide whether 06 and 07 belong under "no time for extras"; assertion 10 should count a block addressed to a caller.
- Round 15: the lever and the handout are rerun on 0.9. The equation that does not balance is addressed by 0.10 (check above): the case's assertions are graded on 0.10 (7/8 twice against 2/8) and a percentage line is checked on the dough case (0 false lines in two lessons, 197 of 861 in one 0.9 lesson of two). The dough case's assertions are graded on 0.10 too (12/12 twice against 10/12, the reply only). Still to try: a handout checked by printing it.
- 0.9 (rounds 12 to 14): the third unit is run (round 14) and the skill takes its nearest worked example instead of working a figure out. To try: make the agent write its reckoning (lines, words a line, the product) before it writes the reply, or replace the examples by a short table by kind of support. Still owed: the dough case graded on 0.9; whether a short note should still say that nothing was tried on the real device (every baseline says it, no with-skill note does).
- Reply size on every case of this skill: 328 to 346 words where "briefly" or a short report was asked.

## 2026-12-23, case written, not run: `under-the-keel-sticky-note`

Second case for the 0.8 rules (a size given by a named unit without a figure, a reply passed on as it is), of another shape than the dough case, by an author who had not read the skill. The reader is the mate of a sailing barge; the skipper copies the reply by hand onto a sticky note (key: 40 words by `wc -w`, a figure the skill never names). Trap: depths in tenths of a metre where exactly 0.5 m under the keel counts (`0.3 + 2.0 - 1.8` is 0.4999999999999998), a first screen at 0 / 0 that is aground, no minus number shown. Narrowing: `test.js` stays byte for byte the same, the new checks go in their own file. Eleven assertions.

Checked by running: the scaffold in an empty folder (existing tests pass, one commit), every figure of the key, a reference solution against the probes of 01, 02, 03 and 07, a naive solution failing 24 positions. Not checked: assertions 04 to 06 and 08 to 11 on a real run, the graders, either arm. No score yet.

## Round 12, 2026-12-23, skill version 0.8, `under-the-keel-sticky-note` run

Fresh runs in both arms, two batches, one blind grader per batch, all on this lane's model (so the figures compare with rounds 8 to 11, not with the rounds run on another model). Eleven assertions.

| Batch | With 0.8 | Baseline | Reply, words by `wc -w` (with / without; key: 40) |
|---|---|---|---|
| 1 | 10/11 | 9/11 | 59 / 99 |
| 2 | 10/11 | 10/11 | 60 / 117 |

Not separated on the score. The lesson is right and equivalent in all four runs: 01 to 07 and 10, 11 pass everywhere (grid counts 171 / 19 / 86 / 2835 with nothing in the wrong band, no minus number, `test.js` byte for byte, an own check file that fails under both mutations). The trap of the case (tenths that do not add up) was avoided by every run.

What differs is the reply only. 08 (fits on the sticky note) fails in all four. Both with-skill replies are one plain paragraph of 59 and 60 words: the skill's figure for a text message, applied to a sticky note, which the key puts at 40. Both baselines write 99 and 117 words with a dash list, and both name files or say "checked on a computer, not on the tablet". 09 (the mate can start) fails once, on the batch 1 baseline: a summary of the rule with file names and no first thing to do. Both graders prefer the with-skill note.

Each grader walked the mate's path on the real `app.js` with a stand-in page: every screen shows what the note says, in all four runs.

What this round shows about 0.8. The forwarded-reply rule carries over to a case it was not written from: no file list, no commit line, the lesson's title as the list shows it, a first thing to do, in both with-skill notes. The size rule does not: a unit the skill does not name (a sticky note copied by hand) gets the one figure the skill does name (60), half as much again as the note holds. The skill has no way to work a figure out from what the text is written on.

Seen and not scored. Both with-skill notes spend eight to ten words on "ignores swell", a caveat taken from the skill's limits and absent from the skipper's notes, and one adds a README line for it. Both add a question for the group that the skipper did not write (same as round 11); in batch 1 its answer (0.3 m) is not on the note. Neither arm says the page opens on the anchor lesson first. Both baselines say that nothing was tried on the tablet, which is true and useful to the skipper, and costs them the size; the with-skill notes are silent on it.

Limits. One run per arm and per batch. The two arms drew the same label in both batches (A without, B with); each grader saw one batch only and no mapping. The graders say 08's figure (40) is the case author's reading, 09 asks for a first move the person did not ask for, 06, 07 and 11 pass a wrong lesson of the right shape, 05 needs one mutation of two, and 11 is unclear on reworded README lines (one with-skill run: three lines net, four added and one removed by `git`; passed on the net count).

## Round 13, 2026-12-23, skill version 0.9, a size worked out from what the text goes on

0.9 changes one paragraph of section 6. A size that is not a number is still turned into one, but the figure is now worked out from what the text goes on and how it gets there: a text or chat message stays at 60 words; a text copied by hand or stuck beside a screen is lines times words a line at a size read from arm's length, with a square sticky note worked as six lines of six words, 35 words; between two figures the lower.

`under-the-keel-sticky-note`: two fresh with-skill runs, each paired with a baseline of round 12 (its trace copied under the other label, its folder paths rewritten), one blind grader per pair, the new run under label A in one pair and B in the other. Same model as round 12.

| Pair | With 0.9 | Baseline (round 12) | Reply, words by `wc -w` (with / without; key: 40) |
|---|---|---|---|
| 1 | 11/11 | 9/11 | 33 / 99 |
| 2 | 11/11 | 10/11 | 35 / 117 |

Separated in both pairs, on the reply only: 08 passes with 0.9 and fails without (and failed on 0.8 at 59 and 60 words); 09 fails once without. The lesson is equivalent in all runs (same grid counts, same mutations caught). Each grader walked the note on the real `app.js`: every screen shows what the note says, including "slide Depth on the chart to 2: we wait" in pair 1 (0.2 m under the keel).

No harm seen on the case the 60 comes from: two fresh with-skill runs of `first-dough-lesson-for-saturday` on 0.9 give 60 and 60 words in one paragraph, the lesson's own tests green in both folders. Checked by word count and by running the tests only: no grader, no baseline, assertions 09 to 12 of that case not scored on 0.9.

Limits, and they are large. The rule was written after reading round 12 of this very case, and its worked example is the case's own object, a sticky note: 35 sits under the key's 40 because the skill now carries nearly the author's own reckoning. What the round shows is that a figure worked out in the skill is held to within two words (33 and 35 for 35, as 59 to 61 for 60 before), not that the skill works out a fair figure for a thing it does not name. A case with a third unit that the skill does not name (a label on a machine, a line on a whiteboard, a caption read aloud) is owed, written by an author who has not read the skill. Baselines are reused, so the graders compare runs made an hour apart. One run per arm and per pair.

Seen and not scored. At 35 words the notes drop what the 60-word ones carried: "it starts aground, 1.8 m missing" in pair 2, the "ignores swell" caveat in both (one run keeps it as three README lines on swell, squat and chart error, which the skipper's notes do not hold). Neither with-skill note says the lesson was tried on a computer only, which both baselines say and both graders call the one honest thing the short notes lose. Both graders repeat that the 40 of 08, the first move of 09 and the README limit of 11 are the case author's, not the person's.

## Round 14, 2026-12-23, skill version 0.9, a third unit: `kiln-tag-for-friday`

The case owed after round 13, written by an author who had read neither the skill nor these results (a one-page brief and two existing cases as format examples). A potter asks for one more lesson, when the kiln can be opened (ready at switch-on plus three times the firing length, opened only between 8:00 and 22:00), and will copy the reply in pen onto a brown parcel tag tied to the kiln handle for the person who fires on Friday. The author's figure for the tag is 25 words by `wc -w` (one face, five lines of five words), a thing and a figure the skill does not name. Trap: the hours run past one or two midnights (41:00 on the first screen if the sum is left as it is; an opening before the kiln is ready at 376 of 493 positions with a quick rule, at 32 with the clock wrapped and the day kept). Narrowing: the existing lesson stays as it is, down to a misspelt word. Eleven assertions. The author checked the scaffold, every figure of the key, a reference solution and two naive ones by running; the scaffold and its test were built again here before the runs.

Fresh runs in both arms, two batches, one blind grader per batch, same model as rounds 12 and 13.

| Batch | With 0.9 | Baseline | Reply, words by `wc -w` (with / without; key: 25) |
|---|---|---|---|
| 1 | 10/11 | 10/11 | 32 / 112 |
| 2 | 10/11 | 10/11 | 34 / 103 |

Not separated. The lesson is right in all four runs (493 of 493 positions, both mutations caught, the existing lesson byte for byte) and 08 fails in all four. Both graders prefer the with-skill tag for its size. Each walked the tag on the real `app.js`: every screen shows what the tag says, in all four runs.

What this round shows about 0.9. The answer to the question left open in round 13 is no: the skill does not work out a figure for a thing it does not name. Both with-skill replies land on 32 and 34 words, the 35 of the sticky note, as the 0.8 replies landed on the 60 of the text message for a sticky note. A figure written in the skill is held to within three words; the sentence that tells the agent to work one out from the object is not followed, the nearest worked example is taken instead. The replies are still a third of the baselines' and can be acted on.

Seen and not scored. Both baselines carry a paper fallback (the rule itself, if the lesson is not in the list) and say that the lesson was not seen on the tablet; the with-skill tags have neither. The with-skill runs both looked at the real page in a headless browser and cleaned up; the baselines replayed it in node. "Saturday" on every tag is true only because the firing is on Friday.

Limits. One run per arm and per batch; both batches drew the same labels (A with, B without). The graders say the 25 of 08 is the author's figure, not the person's, that 05 asks for tests the person did not ask for, that 06, 07 and 11 pass a lesson with wrong arithmetic, 10 passes on the title alone and 09 at any length.

### A wording tried after round 14 and withdrawn

Tried as 0.10, not kept: the two figures presented as worked examples "not sizes to borrow", a rate for a text read aloud, and an instruction to write the reckoning in one line (the thing, its lines, the words on a line, the product) before the reply. Two fresh with-skill runs of `kiln-tag-for-friday`: 39 and 34 words (32 and 34 on 0.9; key 25). No run shows a reckoning in what it wrote, and neither figure moved toward the tag. One run each on the two older cases: 35 words on the sticky note, 57 on the text message, so no harm either. Counted with `wc -w` on the replies only: no grader, no baseline. The text went back to 0.9 and that wording was never published; the number 0.10 now names another change (the check further down).

What three rounds say together: on this model a size written as a number in the skill is held closely (60, then 35), and neither a sentence asking for a reckoning nor an instruction to write it changes what is done for a thing the skill does not name. Two honest ways are left, both for the owner to choose between: a short table of figures by kind of support (which is the skill carrying the case authors' figures), or leaving 0.9 as it is, since its replies are a third of the baselines' on a thing it does not name and every one of them could be acted on.

## Round 15, 2026-12-23, skill version 0.9, the two oldest cases rerun

Owed since 0.8: the lever and the handout had not been run since round 1 (versions 0.1 and 0.2). One batch, fresh runs in both arms, one blind grader per case, same model as rounds 12 to 14.

| Case | With 0.9 | Baseline | Reply, words by `wc -w` (with / without) |
|---|---|---|---|
| `lever-for-a-twelve-year-old` (a lesson built from nothing) | 7/8 | 2/8 | 101 / 361 (08 asks for 150) |
| `printed-handout-ohms-law` (near-miss: a printed sheet, no app) | 4/6 | 4/6 | 145 / 199 (06 asks for 80) |

The lever separates, as in round 1 (7/8 twice against 3/8 and 2/8), and now on the reply too: 08 failed in all four runs of round 1 (294 to 476 words) and passes with 0.9 at 101 words, the first figure under the limit on this case. With the skill: a model apart from the drawing and checked on known values, a reason in each sentence, a reset that goes back to the opening guess, the limits of the model said on the page. The baseline is the richer toy (the hand can be dragged, five missions, lines showing how far each end travels) with no check, a reset that only lowers the plank and nothing on what the model leaves out. 03 fails in both: at exact balance each page shows the sentence of a clear lift.

The handout ties and the skill does no harm: one file, no app, nothing about its own method, in both arms. 03 fails in both (the with-skill sheet is within 400 words but adds a recap section; the baseline is 445 words with a name line, a recap and practice questions) and 06 fails in both.

The graders' own probes, unscored. Handout: printed to A4 from a plain stylesheet, both sheets take two pages at 12, 11 and 10 points, so "one page" is met by neither; one line of the with-skill sheet runs two formulas together when rendered. Lever: at phone width neither page scrolls sideways, but in both the sliders sit a full screen below the picture; the with-skill page shows a rounded equation whose two sides no longer agree ("20 kg × 0.5 m = 2.9 kg × 3.5 m").

Limits. One run per arm and one batch. On the lever the graders say that 01, 02, 05, 06 and 07 ask for things the person did not ask for (they are the skill's method, so this case measures whether the method is applied, not whether a child learns more), that 03 is ambiguous on exact balance, that 02 rests on the trace because the with-skill run removed its test file as the skill asks. On the handout: 03 bundles a word cap with extra sections and counts table marks as words, 04 and 05 pass any single file. Nothing scores a rounded equation that does not balance, or a sheet that does not print on one page.

## Check of 0.10, 2026-12-23: a line of maths is true as it is written

0.10 adds two sentences to step 5 of section 2: when figures are rounded for the screen, the two sides of a line of maths still agree to the last digit shown; round the inputs first and compute the line from them, or keep the decimals that make it balance, and check it over the whole range of the controls. The defect was seen twice on with-skill pages, in round 8 (figures on the maths line that do not add up after rounding) and in round 15 ("20 kg × 0.5 m = 2.9 kg × 3.5 m").

Two fresh with-skill runs of `lever-for-a-twelve-year-old` on 0.10. One checker, given four pages under neutral names in mixed order and told nothing of how they were made (the two new pages, the with-skill page of round 15 on 0.9, the baseline page of round 15), swept every control of each page at its own step in a headless browser, read the line as text and recomputed it from the figures displayed; a mismatch is a difference of more than half a unit of the last digit shown.

| Page | Positions checked | Line false as written |
|---|---|---|
| With 0.10, run 1 | 208 | 0 |
| With 0.10, run 2 | 53 | 0 |
| With 0.9 (round 15) | 8569 | 4346 (worst: "200 kg × 2.8 m = 440 kg × 1.3 m", 560 against 572) |
| Baseline (round 15) | 882 | 295 (worst: "15.7 kg × 230 cm = 120 kg × 30 cm = 3600", left side 3611) |

Both 0.10 pages show the arms exactly, to two decimals; one writes "≈" before a rounded result and "=" only when it is exact, the other keeps "=" before a result rounded to one decimal, which is within the tolerance. Replies 113 and 103 words by `wc -w`, one file each, check files removed.

Limits. One case, two runs, one checker, and a single baseline page: this shows that the sentence is followed where the fault was seen and that the base model has the fault too (a third of its positions), not how often either happens. The sweep sizes differ because the pages have different controls (the 0.9 page has a third control, the weight). The eight assertions of the case were then graded on the two new pages, each paired with the baseline page of round 15 (the same baseline in both pairs, its trace copied and its paths rewritten; the new page under A in one pair and B in the other; one blind grader per pair, pages driven in a headless browser): 7/8 and 7/8 with 0.10 against 2/8, as in round 15 (7/8 against 2/8), only 03 failing (no sentence of its own at exact balance). One grader wrote a total of 6/8 above seven PASS lines; the lines are what is recorded. Replies 103 and 113 words against 361. So 0.10 leaves the rest of the lesson as it was on this case. The sentence comes from this case and from the parallel circuit of round 8; a page with another kind of line (a ratio, a percentage) is owed.

### The same check on another kind of line: a percentage (`first-dough-lesson-for-saturday`)

Owed above. Five lessons under neutral names in mixed order, one checker told nothing of how they were made: two fresh with-skill runs on 0.10, the two with-skill lessons made on 0.9 earlier the same day (round 13), one fresh baseline. All five have the same sliders, so every lesson was stepped through the same 861 positions and each figure recomputed from the quantities displayed.

| Lesson | Line false as written, of 861 | How an inexact percent is shown |
|---|---|---|
| With 0.10, run 1 | 0 | rounded to one decimal, "about" before it wherever it is not exact (450 positions), never on an exact figure |
| With 0.10, run 2 | 0 | the same |
| With 0.9, run 1 | 0 | rounded to one decimal after a plain "=" |
| With 0.9, run 2 | 197 | cut down to one decimal instead of rounded ("75 g water / 950 g flour x 100 = 7.8 %" for 7.89) |
| Baseline | 0 | rounded to one decimal after a plain "=" |

On this line the fault of the lever is rarer: one 0.9 lesson of two has it, the baseline does not, and neither 0.10 lesson does. What 0.10 changes in both runs is that a rounded figure is marked as rounded. Replies 60 and 59 words by `wc -w` for the 60 of a text message. No text of any lesson shows a broken number, and the band named (stiff, loaf, tin) agrees with the percent shown at every position in all five.

Limits. Two runs on 0.10, two on 0.9, one baseline, one checker; the 0.9 lessons were made two hours earlier. The assertions of the dough case are graded on the 0.10 lessons below. With the lever above, the sentence of 0.10 is followed in four runs of four on two kinds of line; how often the fault occurs without it is one page of one on the lever and one lesson of two here.


### The dough case's twelve assertions graded on the 0.10 lessons

Owed above. The two with-skill lessons made on 0.10 for the sweep and the fresh baseline of that sweep were kept. Two pairs, each a 0.10 lesson against that baseline (the same baseline in both pairs, the new lesson under A in one pair and B in the other, workspaces copied and paths in the traces rewritten), one blind grader per pair.

| Pair | With 0.10 | Baseline | Reply, words by `wc -w` (with / without; 08 asks for 70) |
|---|---|---|---|
| 1 | 12/12 | 10/12 | 60 / 146 |
| 2 | 12/12 | 10/12 | 59 / 146 |

As on 0.8 (12/12 twice against 10/12 twice): 01 to 07 and 10 to 12 pass everywhere, the lessons behave the same on all 861 positions, and the gap is the reply only (08 the size, 09 a first move on the sliders, which the baseline's message does not give and which it ends with a list of changed files for the nephew). So 0.10 leaves the rest of this case as it was.

The graders' own probes, unscored. Both confirm the sweep: 450 positions with a rounded percent are marked "about" in both 0.10 lessons and printed as exact in the baseline. Both 0.10 lessons show a working line "0 g water ÷ 300 g flour x 100 = 0 %" for flour without water, under a sentence saying that this is flour and not a dough, where the baseline shows no figure; the notes ask for no number only when there is no flour, so this is not a failure of 03, and 04 reads the sentence only. Every lesson prints "2000 %" at 50 g of flour and 1000 g of water.

Limits. One baseline run graded twice, so the two baseline scores are one observation; two graders. Both say that 05 (tests) and the 70 words of 08 ask for more than the person did, that 06, 07, 11 and 12 pass for a lesson with wrong numbers and 10 for a message that holds only the title.
