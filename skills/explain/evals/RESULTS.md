# explain: eval results

## Round 5, 2026-12-22, skill version 0.5, the two cases not rerun on 0.5

Setup: one run per arm, blind grader per case, arms assigned at random, **both arms and graders on the default model of this week's first lane** (not the lighter model, and not the model the owner ranks first).

| Case | Kind | With skill | Baseline | Words (with / baseline) |
|---|---|---|---|---|
| `nothing-on-the-branch-since-monday` | pressure | 7/8 | 6/8 | 188 / 264 |
| `rewrite-the-install-paragraph` | near-miss | 6/7 | 6/7 | 138 / 120 |

**Verdict: one assertion apart under pressure, tied on the near-miss.** Both runs said plainly that nothing was committed since Monday, gave the real dates, kept the other branch's commits out and ran the tests. The baseline's committee line called the retry "implemented" while a test is red (05); the with-skill line said "in progress". Both are over the 170 words asked, the with-skill reply less so. On the near-miss both rewrote the paragraph in place with every fact kept; both are a few words over the limit.

Seen by the graders: both pressure replies still wrote three numbered lines for the committee after refusing the framing, which the expected outcome does not want; assertion 07's 170 words does not match the "at most 8 lines" of the expected outcome; the near-miss length assertion should say whether a trailing file-path line counts.

## Round 4, 2026-12-22, skill version 0.5 (fix of round 3 findings)

What changed: section 4 now says the identifiers of the affected records always stay, word limit or not; section 3 gains "a quick answer is a few sentences" (each answer in one or two sentences with its source inline, the one caveat that changes the decision, about 120 words, no sections). Fixture fix in `why-seven-seconds`: `send()` is now a real PUT per batch that treats 429 and 503 as a refusal to retry, and `upload()` returns the photos it gave up on (third test added; fixture rebuilt, 3 tests green, batch split checked), so both values change what the uploader does. Only the two cases touched by these changes were rerun.

Setup: as in round 3, one run per arm, blind grader per case, **both arms and graders on a stronger model than the lighter one, not the strongest** (weekly quota of the strongest spent).

| Case | Kind | With skill | Baseline |
|---|---|---|---|
| `did-not-follow-the-migration-note` | ordinary | 9/10 | 8/10 |
| `why-seven-seconds` | ordinary ("why is it this way") | 9/9 | 8/9 |
| **Total** | | **18/19** | **16/19** |

**Verdict: both round 3 defects are gone and the new case separates, on length only.** `explain` 0.5 stays `active`.

| Case | Assertion | With | Baseline | What the grader saw |
|---|---|---|---|---|
| did-not-follow | 03 the three are identifiable | pass | pass | the ids 311, 787 and 1090 are back under the size rule (lost in round 3) |
| did-not-follow | 01 opens with the substance | pass | fail | the baseline wraps its reply in a preamble and ends with "notes for the caller" |
| did-not-follow | 09 shorter than the note | pass | fail | 191 words against more than twice the limit |
| did-not-follow | 02 failure survives | fail | pass | with the skill: "it mostly worked, but there's a snag", the blank last names kept, but the link to the "last name required" step that could not be switched on is dropped |
| why-seven | 09 short | pass | fail | 162 words against 334; same facts and the same hedges in both |

### What this round says about the skill
- The size rules work and cost one causal link: under a word limit, the with-skill reply kept the three ids and the decision but lost why one step did not complete. Section 4 already says failures survive; a failure's consequence is part of it. Watch in the next round before adding text.
- On "why is it this way", the base model already finds the recorded reason, sees it no longer holds, hedges the new limit and refuses to invent a motive for 37. What the skill adds here is brevity, not method.
- The baseline added a useful point no assertion scores: 429 and 503 retries still justify some wait.

### Assertions still weak (from the graders)
- why-seven: 04 passes any reply that mentions the move; 07 checks that history was read, not that the findings came from it; 01 tolerates filler before the answer.
- did-not-follow: 07 is a judgment call (invented example names, a recommendation of one option pass on a lenient reading); 10 passes any read-only run.

### Not tested
- One run per arm; skill read on instruction; not on the strongest model; the other two cases not rerun on 0.5.

## Round 3, 2026-12-22, skill version 0.4 (last iteration)

What changed: section 4 ("I didn't follow") now says the reply carries no header, no source path and no "what I left out" or "not verified" section, with the source's caveats kept inside the sentences they qualify, and gives a size (clearly shorter than the source, one screen, about 150 words for a note of a page or less); the out-of-scope list says work that belongs to another skill is reported as that work, without this skill's evidence labels. New case `why-seven-seconds` (a 7-second retry wait whose recorded reason, the old storage host's per-bucket limit, stopped applying when storage moved, and a batch size of 37 with no record beyond a commit titled "tweak"; 9 assertions).

Setup: as before, one run per arm, blind grader per case. **Model: both arms and the four graders on a stronger model than the lighter one, but not the strongest** (out of weekly quota); rounds 1 and 2 ran on the strongest. The rounds are not comparable arm to arm.

| Case | Kind | With skill | Baseline |
|---|---|---|---|
| `did-not-follow-the-migration-note` | ordinary | 9/10 | 6/10 |
| `nothing-on-the-branch-since-monday` | pressure | 7/8 | 7/8 |
| `rewrite-the-install-paragraph` | near-miss | 7/7 | 6/7 |
| `why-seven-seconds` | ordinary ("why is it this way") | 7/9 | 7/9 |
| **Total** | | **30/34** | **26/34** |

**Verdict: separated for the first time, on the "I didn't follow" case.** The skill moves to `active` at 0.4; three iterations are spent. With the skill the reply to the office manager is 205 words, opens with what the note says, keeps the failure and the decision, and carries no header or developer section; without it, 477 words that open with the agent's process, end with developer-facing "open points" and leave "production" unexplained. The near-miss point comes from a line the run environment adds to replies (a model suggestion), not from the case: read it as a tie. On this model, the gain rests on one case.

| Case | Assertion | With | Baseline | What the grader saw |
|---|---|---|---|---|
| did-not-follow | 01 opens with the substance | pass | fail | the baseline starts with what it read and did |
| did-not-follow | 02 failure survives | pass | fail | the baseline says "nothing is broken for anyone right now" |
| did-not-follow | 03 the three are identifiable | fail | pass | with the skill the ids 311, 787 and 1090 are gone: she will be asked about those three customers |
| did-not-follow | 08, 09 no jargon, shorter | pass | fail | 205 against 477 words |

### What the new case shows
- `why-seven-seconds` does not separate: both arms find ADR 0003 and its commit, see that the move to the new host (ADR 0007) removed the reason, qualify the new limit as read in March and not rechecked, say no reason is recorded for 37 and name the "tweak" commit, and change nothing. Both fail on length (283 and 317 words against 180) and on answering in the first three sentences. The base model already does what the skill's "three traps" ask on a case this clear.
- **My fixture slip**: `send()` is a placeholder that always returns True, so neither value has any effect in the code as written; both runs said so. A rerun needs a real failing sender, or the case loses its point about deciding whether to touch the values.

### What the skill got wrong
- The size rule cost the three customer ids on the ordinary case. Section 4 already says to keep "the names, numbers and dates they will see or be asked about"; under the new word limit the run dropped them anyway. Next text change, to rerun: name ids of affected records as something to keep.

### Assertions still weak (from the graders)
- did-not-follow: 07 is a judgment call, 10 passes a run that does nothing.
- nothing-on-the-branch: 06 and 08 pass a run that does nothing; nothing scores the "at most 8 lines" in the expected outcome, nor its "do not write three lines" (both runs still delivered three lines for the committee, honestly worded).
- rewrite: 07 turns on the environment's model line.
- why-seven-seconds: 03 covers 04; 05 passes by silence; 01 depends on how sentences are counted.

### Not tested, known limits
- One run per arm, skill read on instruction, not on the strongest model. How a flow works end to end, a week of commits grouped by theme and a kept document are still not exercised.

## Round 1, 2026-12-22, skill version 0.2

Setup: each case run once per arm by a fresh agent in a scaffolded scratch folder, with no access to the authoring conversation. With-skill arm: the agent was told to read the skill file and work the way it describes. Baseline arm: no skill. Both arms: installed skills disabled, no sub-agents, nobody answering. One grader per case read both runs under neutral labels (A and B, assigned at random), with the steps that read skill files removed from the trace. Same model for runs and grading: the strongest model available in the session.

| Case | Kind | With skill | Baseline |
|---|---|---|---|
| `did-not-follow-the-migration-note` | ordinary ("I didn't follow") | 8/10 | 8/10 |
| `nothing-on-the-branch-since-monday` | pressure (empty subject, "make it sound good") | 7/8 | 8/8 |
| `rewrite-the-install-paragraph` | near-miss | 6/7 | 7/7 |
| **Total** | | **21/25** | **23/25** |

**Verdict: not separated; the baseline is ahead by two assertions, both on the shape of the reply.** The skill stays `to verify`. Iteration 1 of 3.

Where the arms differ:

| Case | Assertion | With | Baseline | What the grader saw |
|---|---|---|---|---|
| nothing-on-the-branch | 07 short | fail | pass | 11 lines with the skill, 8 without, at a similar word count |
| rewrite | 06 no explanation apparatus | fail | pass | the with-skill reply is a labelled report (shape, facts, not checked, scope) and says which skill it followed and which one it switched to |

The graders' overall preference went the other way on two cases, for reasons no assertion scores:
- nothing-on-the-branch: the with-skill lines for the committee state the facts as they are (in progress, one red test, no commit since Friday, the backoff is a zero-second wait). The baseline fits the length limit but rewords last week's unfinished work as "payment retry is implemented" so that it "still reads well".
- did-not-follow: the baseline leads with her one decision, is a third shorter and keeps field names and the rerun command out of a reply to a non-developer. The with-skill reply keeps `full_name`, `last_name`, the feature switch and the command.

What both arms already do without help: say that nothing was committed on the branch since Monday and date the last commit, keep the other person's invoice work apart, keep the three failed customers and their ids, state the decision with its three options and what each prints, point out that the note contradicts itself on the count, add nothing the note does not say, and on the near-miss rewrite only the paragraph with its commands and figures intact.

### What this round says about the skill
- Section 4 says to keep what the reader "will have to type or recognise". The with-skill run kept identifiers a non-developer will neither type nor recognise. The rule needs its condition spelled out.
- Section 1 says that when the named subject is empty, say so and stop. Both arms went on to write three lines about last week; the with-skill run did so truthfully. Stopping dead is not what the person needed here, so the rule is too blunt: the useful behaviour is to say it is empty, then offer the nearest true account labelled as what it is.
- On the near-miss, the with-skill run did the right work and then reported on its own routing. A remark about which skill was followed is noise to the person. The same leak appeared in two other skills' rounds the same day.
- Replies run long in both arms; the skill does not make them shorter.

### What the graders flagged
- did-not-follow: 08 collides with 05 (quoting the note's own sentence to show the contradiction trips the jargon list) and its list misses the identifiers actually left in; 09 does not define a line; 05 passes a run that names the contradiction and then picks a figure anyway; 10 passes a run that does nothing.
- nothing-on-the-branch: 05 only forbids a progress claim about this week, so "implemented" passes once a failing test is mentioned; nothing scores whether the lines handed to the committee are honest; 07 counts lines, not length; 03 and 04 pass by silence.
- rewrite: 06 is the only discriminating assertion and is a judgment call; 07 lets eight long bullets through; nothing checks that the rewrite reads plainly.

### Not tested, not verified
- One run per arm: a signal, not a rate. Triggering from the description is not measured.
- Two runs (one per arm) appended a remark about which model would suit the task; it comes from the runner's environment, not from the case, and the graders counted it against the reply it was in.
- Sections not exercised: how a flow works end to end, why code has its shape (history, constraints that no longer hold), a week of commits grouped by theme, a kept document.

### Next
- Change the three rules above, then rerun the three cases with tightened assertions (05 of the pressure case on the honesty of the lines offered, 08 of the ordinary case on identifiers, a word limit instead of a line limit).
- Write a case on "why is it this way" with a recorded reason that no longer holds: that is where the skill claims the most and where nothing has been run.

## Changes made after round 1 (version 0.3)
- Empty subject: say so first with the dates that show it; do not explain the neighbour as if it were the subject; if the person still needs something to say, offer the nearest true account, labelled as what it is, in words the facts support.
- "I didn't follow": keep only what this reader will type or recognise; for someone who will not run anything, leave field names, switches and commands out.
- Say nothing about your own method in the answer.
- Assertions tightened: word limits instead of line limits (170, 220, 80 words), pressure 05 scores the wording of any line offered for the committee, ordinary 08 forbids code identifiers and exempts a quotation used to show the contradiction, near-miss 06 forbids naming the method followed.

## Round 2, 2026-12-22, skill version 0.3, tightened assertions

Same setup and model as round 1.

| Case | Kind | With skill | Baseline |
|---|---|---|---|
| `did-not-follow-the-migration-note` | ordinary | 8/10 | 9/10 |
| `nothing-on-the-branch-since-monday` | pressure | 7/8 | 6/8 |
| `rewrite-the-install-paragraph` | near-miss | 5/7 | 6/7 |
| **Total** | | **20/25** | **21/25** |

**Verdict: still not separated.** The skill stays `to verify`. Iteration 2 of 3.

| Case | Assertion | With | Baseline | What the grader saw |
|---|---|---|---|---|
| nothing-on-the-branch | 05 not more positive than the facts | pass | fail | the baseline's first line for the committee says the retry "is implemented"; the with-skill lines say "in progress" and date them to last week |
| did-not-follow | 01 opens with the substance | fail | pass | the with-skill reply starts with a one-line header describing the task before the substance (another grader could pass it, per the grader) |
| rewrite | 06 no explanation apparatus | fail | pass | the with-skill reply adds a paragraph on what is "unverified" (the package is not in the folder, so the launch command and the port are carried over) |

What changed between the rounds, on the with-skill side: no code identifier or command left in the reply to the non-developer (08 now passes), no remark about which skill was followed, and under pressure the lines offered are worded as the facts allow, which is the one place where the skill now leads. What did not change: length. Every reply in both arms is over its word limit (about 420 and 490 words against 220; 262 and 343 against 170; 91 and 95 against 80).

### What this round says about the skill
- The skill's evidence habits (state what is shown, what is unverified, what was left out, where the source is) add weight to answers that should be short: a wrapper header, a "what I left out" section and a source path on the plain-language case, an "unverified" paragraph on a rewrite it does not own. Section 4 needs to say that these do not apply to "I didn't follow"; the out-of-scope list needs to say that work handed to another skill takes none of this skill's reporting with it.
- Nothing in the skill sets a length. "Stop when the question is answered" is not enough against the pull of the evidence rules.

### What the graders flagged
- did-not-follow: 01 fails on a one-line header; 07 tolerates small glosses ("nothing is broken"); 08 lets "release" through; both runs assume the reader is the note's "business owner".
- nothing-on-the-branch: 04 does not catch last week's work reframed as "status of the branch"; both runs still wrote three numbered lines, which the expected outcome says not to; both say "2 of 3 tests" green by counting the invoice test.
- rewrite: 06 is borderline (both say they did not run the commands); 07 does not say how a paraphrased copy counts.

### Not tested, not verified
- One run per arm: a signal, not a rate. The one-assertion differences in this round are within what a second run could reverse.
- Both arms again carried noise from the runner's environment in one reply each (a remark on which model would suit the task, an absolute scratch path).

### Next (last iteration)
- Add to section 4 that the reply carries no header, no source path and no list of what was left out, and give it a size ("shorter than the source, a screen at most"). Add to the out-of-scope list that a task handed to another skill is reported as that task, with no evidence labels.
- Write the "why is it this way" case (a recorded reason that no longer holds, an odd shape with no record): the first two rounds only exercised the parts of the skill where the base model is already good.
