# explain: eval results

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
