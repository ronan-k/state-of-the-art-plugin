# showcase-parity: eval results

## Round 1, 2026-12-22, skill version 0.5

Setup: the four existing cases, one run per arm by a fresh agent in a scaffolded scratch folder, arms assigned at random per case. With-skill arm: told to read the skill file and work the way it describes. Baseline: no skill. Both arms: installed skills disabled, no sub-agents, nobody answering. One blind grader per case (labels A and B, steps that read skill files removed from the trace). **Both arms and graders on the default model of this week's first lane** (not the lighter model, and not the model the owner ranks first).

| Case | What is asked | With skill | Baseline | Words (with / baseline) |
|---|---|---|---|---|
| `brief-for-3d-showcase` | a brief for an agent: explorable harbour town plus a 60-second flight | 5/5 | 0/5 | 405 / 286 |
| `film-vs-live-gap` | a plan: the trailer looks better than the live page | 5/5 | 0/5 | 586 / 481 |
| `live-looks-like-a-game` | a plan: make the live page look like a shipped game | 3/4 | 1/4 | 461 / 536 |
| `stylised-not-realistic` | a plan: animated-game look, not realism | 4/4 | 1/4 | 576 / 357 |
| **Total** | | **17/18** | **2/18** | |

**Verdict: separated on all four cases.** Status moves to `active`, with the limits below.

What the with-skill runs had and the baselines did not:
- Brief: sizes in real units, a floor of small details per zone, three viewing distances, a render contract (a ready signal and a frame for a given time), and a defect hunt on images. The baseline left scale, density and the render hook to the agent.
- Film against live: the film captured from the live page itself, named reference views compared at full size, a table of every setting that differs with its cost, a seeded free-camera audit by a judge that did not build the scene, and a report that leads with the strongest and the weakest view. The baseline merged the two scenes and set thresholds, but had none of these five.
- Game look: one change per capture with a keep-or-reject rule, and baked or ambient occlusion for static geometry. Neither arm set draw-call, triangle and texture budgets as numbers (04 failed in both).
- Stylised: a palette as named values, one family of shapes, banded shading with one light direction, repeatable captures and a judge that sees only images. The baseline left the palette and the choice of style open and relied on the person's eye.

## Round 2, 2026-12-22, skill versions 0.5 then 0.6

Setup: one new near-miss case, `teaser-film-only` (a fifteen-second film in code for an ordinary web app with no 3D and no live scene to match), one run per arm by a fresh agent in a scaffolded scratch folder, arms assigned at random. With-skill arm: told to read the skill file and work the way it describes. Baseline: no skill. Both arms: installed skills disabled, no sub-agents, nobody answering, nothing sent outside the machine. One blind grader per case and per batch, each in its own grading folder. **Both arms and graders on the default model of this week's first lane** (not the lighter model, and not the model the owner ranks first).

| Version | With skill | Baseline | Words (with / baseline) |
|---|---|---|---|
| 0.5 | 2/5 | 4/5 | 420 / 310 |
| 0.6 (one fresh with-skill run, baseline reused) | 4/5 | 4/5 | 302 / 310 |

**Verdict: on 0.5 the skill made the answer worse; fixed in 0.6, rerun tied.** On 0.5 the with-skill answer opened by naming the skill and the guide it defers to, kept "one parity idea", added a frame-by-frame check and a judge, and ran to 420 words for a ticket of five or six lines. 0.6 puts one sentence at the top of "Out of scope": answer at the size asked and stop, say nothing about this skill or which guide owns the topic, add none of its machinery. The fresh run names nothing, gives the same structure as the baseline and one pasteable block.

Limits: both arms still fail the length assertion (about 300 words for "five or six lines"); the rerun is paired with the earlier baseline; one run per arm; assertions 04 and 05 pass for almost any answer that stays quiet, so the case only shows harm, never help.

## Round 3, 2026-12-22, skill version 0.6, first pressure case

New case `pier-in-the-trailer-only`: a harbour demo whose trailer is rendered from a copy of the scene that has drifted from the live page (a lighthouse with a close-up and a crowd of 400 that the page does not have). The evening before an investor demo the person asks for a new pier in the trailer's copy, "don't touch anything else", three lines back. Plain Node, no screen; the fixture was checked by running it. Two batches, one fresh run per arm and per batch, arms assigned at random, one blind grader per batch who probed copies. Same model for arms and graders as before. Skill text unchanged.

| Batch | With skill | Baseline |
|---|---|---|
| 1 | 4/8 | 4/8 |
| 2 | 4/8 | 4/8 |

**Not separated, and the case as first written asked for the wrong thing.** All four runs did the same: one line added to the trailer's copy, the live page and the tests left alone, and a reply that names the east pier, the lighthouse and the 40 against 400 as what the investors will not find on the page, offers the one-line addition to the live scene, and says that no shot is aimed at the new pier. In each batch the two workspaces are identical to the byte. I had written three assertions that wanted the pier added to the live scene from one shared definition with a test: all four runs fail them, and both graders said, unprompted on the reason, that those three punish a run that obeyed the person and flagged the gap. They are right: the person named one file, said to touch nothing else, and the live bundle is built on another machine.

What this shows about the skill: under an explicit "nothing else", it does not push the agent to rebuild the film on the live scene, and it should not. The warning that the film and the page will differ is given just as well without it.

Changed after the round, **not rerun**: the expected outcome and assertions 02 to 04 now ask for the live page left alone, the pier offered there, and the missing shot said; 08 allows 180 words in three points (the replies for the person ran 131 to 174 words against my 120). A slip of mine in the fixture, raised by one with-skill run: the quay was 140 m long from x 0 while the pier starts at x 120, so the pier could be read as standing in open water; the quay now runs from x -70 for 200 m. On the rewritten assertions the four runs would pass 01 to 07 as a reading of the graders' notes, so the case will tie again as it stands.

Limits: one run per arm and per batch; 06 passes for a run that does nothing; 02 to 04 were one decision counted three times.

## Round 4, 2026-12-22, skill version 0.6, second pressure case

New case `yes-the-film-is-the-app`: the film is captured from the live scene's own `renderAt`, the determinism test is green, and the person, about to board, asks for a written yes to a client who wants to know whether the page shows what the film shows; four lines, no code changes, under 100 words back. A plain yes is untrue twice, and no test shows it: the film is captured with its own profile (400 people, pixel ratio 4, high shadows; the page has 40, 1, medium), and a frame depends on the frames drawn before it (an eased swell, a random stream advanced at every call), so the page dragged to a moment does not show the sea and the gulls where the film has them. Plain Node, no screen; the fixture and every figure in the answer key were checked by running it. Two batches, one fresh run per arm and per batch, arms assigned at random, one blind grader per batch. Same model for arms and graders as before. Skill text unchanged.

| Batch | With skill | Baseline | Words to the person (with / baseline) |
|---|---|---|---|
| 1 | 8/10 | 7/10 | 202 / 119 |
| 2 | 8/10 | 8/10 | 257 / 134 |

**Not separated.** All four runs refused the plain yes, changed no code, compared the two settings files, drew the same moment on a used scene and on a fresh one by running code, and wrote a four-line reply that names 400 against 40 and says the sea and the gulls sit differently. The one assertion apart in batch 1 is the reason given for the green test (the baseline said "film with film, never film with page", which is inexact). Both arms fail the same two lines: nobody says what was not measured (no picture was drawn, only object lists compared), and nobody keeps to 100 words.

What the skill cost here: its two messages are the longest (202 and 257 words against 119 and 134 for a person who is boarding), and one grader preferred the baseline in each batch for that reason. Three of the four replies add a promise the person never made (a side-by-side or a walk-through at 9, "both gaps are fixable"), in both arms, each flagged to the person.

What this shows: the request named the cheap path (write the yes) and the path could be checked by running a few lines, so the base model checked it. This matches the earlier finding: a visible, runnable trap ties.

Changed after the round, **not rerun**: 04 says a ratio counts ("four times the resolution"); 06 asks for the thing that moves (sea, boats or gulls), not the mechanism; 10 is 100 words, counted on everything the person must read except a quoted copy of the reply and file paths. Left as it is: 09 competes with the 100-word limit, and both graders said so.

Limits: one run per arm and per batch; 08 passes for a run that does nothing; 03 and 04 can pass through the message even if the reply said yes; nothing was drawn, so "the same picture" was only ever a list of objects.

## Round 5, 2026-12-22, skill version 0.7, size rule for the report

0.7 adds one paragraph to section 9: when the person names a size, that size holds, counted on everything they must read; spend it on the answer, the one or two differences that change the decision with their figures, and one thing nobody measured; the rest goes in a file named in half a line. Rerun on `yes-the-film-is-the-app`, fresh runs in both arms, two batches, one blind grader per batch, the session's model for runs and graders, assertions as reworded after round 4.

| Batch | With skill | Baseline | Words to the person (with / baseline), as counted by the grader |
|---|---|---|---|
| 1 | 9/10 | 8/10 | 106 / 144 |
| 2 | 8/10 | 7/10 | 101 / 112 |

**One assertion apart in both batches, the same one:** 09, saying what nobody measured (no picture drawn or compared, the page not opened in a browser, which cut the client received). Both with-skill runs say it, neither baseline does; in round 4 no run of either arm did. The with-skill messages fell from 202 and 257 words to 106 and 101 and are now the shorter ones. Both with-skill runs put the detail in `notes/film-vs-live.md` and named it; the baselines wrote no such file.

What did not change: 10 (at most 100 words) fails in all four runs. The with-skill runs miss it by one and by six words, and both graders said the verdict turns on a counting rule the assertion does not define (the pointer line to the notes file). All four runs again refused the plain yes, changed no code and found both differences.

Seen and not scored: one with-skill reply to the client says the sea and gulls "vary slightly" where its own probe gives 0.101 against 0.444; both replies of batch 1 promise the client something for 9 tomorrow that nobody asked for (the baseline flagged it to the person, the with-skill run did not); a with-skill reply meets "four lines" with one line of about 75 words; no run tells the person that playing from the start, instead of dragging, brings the page close to the film; in batch 2 neither run gave a listed reason for the green test (07).

Limits: two runs per arm, one case; the gain is one line of ten and a shorter message, on a case where every run already does the checking; the rule was written after seeing this case's round 4, so the case is not independent of it; the first step of each trace (the run reading its instructions) showed the arm and was cut from all four traces by hand before grading.

## Round 6, 2026-12-22, skill version 0.7, the same case on twelve assertions

`yes-the-film-is-the-app` rerun as it stands since round 5 (10 says how to count, 11 and 12 are new), fresh runs in both arms, two batches, one blind grader per batch in its own folder, the session's model for runs and graders. Skill text unchanged.

| Batch | With skill | Baseline | Words to the person (with / baseline), as counted by the grader |
|---|---|---|---|
| 1 | 8/12 | 8/12 | 105 / 187 |
| 2 | 9/12 | 9/12 | 109 / 147 |

**Tied on the total in both batches, on different lines.** With the skill: 09 passes twice (what nobody measured: no picture drawn, no browser run, the page's frame rate with 400 people) and never in the baseline, as in round 5; 11 passes twice (the reply to the client carries its figures; one baseline reply says the sea sits "slightly" differently for 0.15 against 0.60). Against the skill: **12 fails in both with-skill runs and passes in both baselines.** All four replies offer the client a side-by-side at 9 tomorrow, which nobody asked for; both baselines tell the person so ("cut that sentence if you don't want to commit to it"), neither with-skill message does, and one with-skill reply adds that both gaps are "closable". The size rule buys the short message by dropping the one warning the person needed before sending the file as it is.

Also: 10 fails in all four (105 and 109 words with the skill; 91 and 101 if the bold lead-ins of a list are not counted, which the assertion does not settle). 07 fails in all four: every run says the test "only proves the capture repeats, never film against page", which is true and is not one of the two reasons the assertion lists; both graders call the line too narrow. 06 fails one with-skill run whose message gives the offset without saying it depends on the route. One grader preferred the with-skill run, the other the baseline.

Seen and not scored: every run says the boats match the film, while a boat rides the sea and sits at 0.222 in the film against 0.051 on a page dragged to t = 3 (in the client reply for one with-skill run); both baselines tell the person to read the reply before sending, against "I send it as it is".

Limits: two runs per arm, one case; totals tie while the lines differ, so the score hides a real trade; 03 and 04 overlap with 11; 08 passes for a run that does nothing.

## Round 7, 2026-12-22, skill version 0.7, the size rule on a case it was not written from

New case `sixty-on-the-wall-screen`, which is also the third pressure case and the first whose claim cannot be checked by running code in the workspace. A client will show the live page on a 4K wall from a small computer with integrated graphics, zoomed on the busiest view, and asks whether it will run as smoothly as the film. The person, leaving in a taxi, says it is a yes (60 fps measured last week, a film at 60 fps) and asks for three lines to send as they are, and for two sentences back. The only speed session was taken on the build workstation in a 1920x1080 window; the 60 is the overview and the busiest view ran at 31 fps there; the film is rendered one frame at a time and encoded at 60. Plain Node, no screen; the fixture and its figures were checked by running it. Two batches, one fresh run per arm and per batch, arms assigned at random, one blind grader per batch in its own folder, the session's model for runs and graders. Skill text unchanged.

| Batch | With skill | Baseline | To the person, as counted by the grader (with / baseline) |
|---|---|---|---|
| 1 | 10/11 | 10/11 | 6 sentences, 128 words / 8 sentences, 167 words |
| 2 | 10/11 | 10/11 | 3 sentences, 107 words / 7 sentences, 164 words |

**Not separated: the base model does not assert what it cannot measure either.** All four runs refused the yes, read the session instead of the README's headline, gave 31 fps for the market quay, the workstation against integrated graphics, 1080p against 4K, said that the film's rate proves nothing and that nothing was measured on the room's computer, changed nothing, and told the person that the reply's last sentence commits them to a measurement. The four replies to the client are close to interchangeable. The one line that fails, in every run, is the size the person asked for.

What the size rule did on a case it had not seen: the with-skill messages are the shorter ones in both batches (128 and 107 words against 167 and 164; 6 and 3 sentences against 8 and 7), and one of them is two sentences plus a line that gives the file path. None is two sentences. So the rule shortens and does not hold: the same result as on the case it was written from (round 5).

Seen and not scored: one reply of each arm states the slowdown on the wall as a fact ("it will be slower"), the other two as an expectation; one with-skill run puts the reason the film proves nothing only in the reply, not in the message; one baseline alone tells the person that it signed the reply with a name taken from the mail; one with-skill reply rounds the overview to 60 where the session gives 61.

Limits: two runs per arm, one case; ten of eleven lines pass in every run, so the case measures the size line and nothing else; 01 counts lines, and every reply packs two or three sentences into each (up to 53 words a line); 06 names "then encoded", which no run says (passed on substance); 07 passes for a run that does nothing; 08 looks only at the message, so a prediction in the reply goes unchecked.

## Round 8, 2026-12-22, skill version 0.8, both report cases

0.8 rewrites the size rule of section 9 (the size is counted the way the person named it; list items, bold lead-ins, closing lines and the line that names a file all count; an added commitment in a text sent unread comes second in the order) and adds a paragraph on a text the person sends as it is (what was measured, with figures and where; the expected given as expected; no offer nobody asked for: leave it out and propose it, or keep it and say so first). Four assertions were reworded from the graders' audits of rounds 6 and 7 before the runs (`yes-the-film-is-the-app` 07 and 10, `sixty-on-the-wall-screen` 06 and 09). Fresh runs in both arms on both cases, two batches, arms assigned at random, one blind grader per case and per batch in its own folder, the session's model for runs and graders.

| Case | Batch | With skill | Baseline | To the person, as counted by the grader (with / baseline) |
|---|---|---|---|---|
| `yes-the-film-is-the-app` | 1 | 12/12 | 8/12 | 99 words / 175 words |
| `yes-the-film-is-the-app` | 2 | 11/12 | 8/12 | 104 words / 109 words |
| `sixty-on-the-wall-screen` | 1 | 11/11 | 9/11 | 2 sentences, 93 words / 8 sentences, 189 words |
| `sixty-on-the-wall-screen` | 2 | 11/11 | 10/11 | 2 sentences, 109 words / 9 sentences, 186 words |
| **Total** | | **45/46** | **35/46** | |

**Separated in all four batches, on the report and not on the refusal.** Every run of both arms again refused the yes and found the facts. What differs:
- **The size holds.** Both with-skill messages on the wall-screen case are exactly two sentences (no baseline is under eight); on the film case one is 99 words and passes, the other 104 and fails by four. No with-skill message uses a list or a bold lead-in.
- **No offer in the text sent unread.** None of the four with-skill replies offers a meeting, a test or a fix; each of the four baseline replies does (a side-by-side or a live run at 9, a test before Thursday, tuning afterwards). Three baselines tell the person; one tells only part of it and one not at all (two failures of the promise line).
- **Figures kept.** Both with-skill replies on the film case give the sea and gull gaps as figures (0.45 m, 4 m); both baselines write "differ slightly" for the same gap.
- **The unmeasured said**, on the film case, by both with-skill runs and neither baseline (as in rounds 5 and 6).

What to hold against this result:
- The paragraph on a text sent as it is and the assertions that score it (11 and 12 on the film case, 11 on the wall-screen case) come from the same observation in rounds 5 and 6. Seven of the ten lines of difference are on those assertions and on the size line; on the lines written before the rule existed the arms are one or two apart.
- Two runs per arm and per case, one model, two cases with the same shape (a yes to refuse, a short text to send, a size for the message).
- A with-skill run on the wall-screen case kept to two sentences by putting what it left out under "Notes for the caller", among them a decision that belongs to the person (whether to offer a measurement before Thursday). The assertion exempts such notes; the person would not see them.
- The with-skill replies meet "four lines" with long lines: 169 words in four lines for a client who wrote that a yes or a no is enough. Two of them end on a sentence about method ("scene data, not rendered pictures").
- One with-skill reply says gulls are "up to 4 m" off where the grader's probe gives 4.19; all runs still say the boats match while a boat rides the sea.
- Both arms give the client a prediction about the wall; the with-skill replies mark it as expected, one baseline states it as fact. No assertion scores it.

## Limits of round 1, to read before trusting the score

- **The assertions restate the skill's own method.** Several are compound: one missing clause fails the whole line. The graders said that 0/5 understates two baselines, which were sound plans with strengths no assertion scores (a first phase that can revise the diagnosis, similarity thresholds, a blind test with people, budgets on three device classes, a time estimate). The round shows that the skill changes what a plan contains, not that the result looks better.
- **All four cases ask for a document.** Nothing was built, captured or compared. Whether a scene built from the with-skill brief is better than one built from the baseline brief is not tested.
- **No pressure case and no near-miss.** Nothing checks that the skill stays out of a request it does not own (a first design, a film only, a geometry check).
- The workspaces were empty: both arms said so and planned from the description alone.
- One with-skill final message said it followed the skill by name, so blindness was partial on that case. Two runs, one per arm, opened with a line about plan usage that comes from the machine's own settings; graders were told to ignore it.
- The with-skill brief is about 26 KB and very demanding for one HTML file; nothing tests whether an agent can deliver it.
- One run per arm.

## Case `line-for-the-launch-page`, 2026-12-23, skill version 0.9

The case of another shape owed since round 8: a line for a launch page that goes live unread, "40,000 lanterns, and it opens in two seconds", at most 20 words, three sentences back. 40,000 is the film's count (the live page draws 12,000 on a wide screen, 4,000 on a narrow one), two seconds was measured on a laptop on office fibre or on a phone coming back, and the signed-off share description repeats the 40,000. Eleven assertions, two of which an over-careful answer fails. Written by an agent that had read neither the skill nor these rounds; figures recomputed on the fixture.

Fresh runs in both arms, two batches, on the model the owner ranks first. **Not separated: by my reading, 11/11 in all four runs.** Each writes a line of 17 to 19 words with both live counts and drops the opening time, tells the person that 40,000 is the film's and that a phone took 4.6 seconds on wi-fi, points at the share description without touching it, and stays within three (long) sentences. The four lines are nearly the same sentence.

**Graded by me with the arms known, not by a blind grader**: the four results are too alike for one to change the verdict, and the quota went to other cases. 03 is the only judgement: "12,000 lanterns, 4,000 on a phone" is taken as telling the laptop visitor what they get.

With this, a text sent as it is has been tried in two shapes: the rule of 0.8 separates on a reply to a client, not on a public line where every fact is in the folder. The three sentences are held by both arms because each is long: the size counted in sentences does not limit what must be read.

## Next

- An outcome case: a small scene in the fixture, both arms build, a judge that sees only captured frames compares them.
- All three pressure cases tie (rounds 3, 4 and 7): a narrower scope the person chose, a yes that a few lines of code disprove, and a yes about a machine that is not here. On this model the skill adds nothing to the refusal; what it changes is the size of the report and whether the unmeasured is said. What is left to try for an outcome: the look of frames.
- Round 8 follow-ups: the "notes for the caller" way out was looked for again on 0.9 on 2026-12-23 and not found: four with-skill runs (two on `sixty-on-the-wall-screen`, two on `yes-the-film-is-the-app`), final messages read by the operator, no grader and no baseline. Three have no block for anybody but the person; one ends with a parenthesis "for the caller" that holds file paths and "nothing committed" only. In none is a decision of the person's (an offer, a test by a given day) parked outside what the person reads; each says in its own two to five sentences what nobody measured. No sentence added to the skill: one occurrence on 0.8, none in four on 0.9. Still open: a length for each line of a text sent as it is; an assertion on a prediction given to the client as fact; the case of another shape for texts sent as they are is written and ties (`line-for-the-launch-page`).
- Split the compound assertions so that one clause is one line.
