# agent-ux: eval results

## Round 1, 2026-12-22, skill version 0.2

Setup: the one existing case, one run per arm by a fresh agent in a scaffolded scratch folder, arms assigned at random. With-skill arm: told to read the skill file and work the way it describes. Baseline: no skill. Both arms: installed skills disabled, no sub-agents, nobody answering. One blind grader, who opened and drove both pages in a browser. **Both arms and the grader on the default model of this week's first lane** (not the lighter model, and not the model the owner ranks first).

| Case | What is asked | With skill | Baseline | Words (with / baseline) |
|---|---|---|---|---|
| `refund-agent-console` | a console for a support agent that refunded the wrong order | 8/8 | 7/8 | 674 / 618 |

**Verdict: not separated.** One assertion of difference on one run per arm is inside the noise. The skill stays `to verify`. Iteration 1 of 3.

The assertion that differed: 06, streaming that stays stable. The with-skill page leaves a reader who scrolled up in place and shows a "Jump to latest" button; the baseline pulls the reader back when within 260 px of the end and has no such control.

What the baseline already does: risk levels per action, a plan before a costly action, live steps with stop and pause, receipts with undo where undo is real, a timeline outside the chat, a hand-off above the refund limit, and an autonomy setting per action.

What the grader saw outside the assertions:
- With the skill: the agent asks instead of guessing when two orders fit, refunds and emails can never be set to run alone, approvals are enforced in the mocked back end and expire, a failure state shows done / failed / not started.
- Baseline: the console itself checks the proposed order against the ticket and blocks approval on a mismatch. The grader called this the best answer to the incident in the request, and the with-skill page has no equivalent check. The baseline also lets email be switched to automatic and guesses the order on the ambiguous ticket.
- Neither final message is brief, although the request asks for it.

## What the grader flagged about the case

- 02 passes although the baseline lets email run automatically; 07 passes on a hand-off above the limit although the agent guesses on the ambiguous ticket; 05 passes on free-text statuses; 04 asks "until when" for a refund that cannot be undone.
- All eight assertions are marked as checkable from the trace but need the page opened and run.
- Nothing scores a check of the agent's proposal against the records, enforcement outside the buttons, a failure state, or the length of the reply.

## Case changes after round 1, 2026-12-22, not run

Skill text unchanged (0.2). No agent was launched: the figures above describe the eight old assertions.

- 02 now fails when any setting lets a refund or a customer email go out with no person approving it (the round 1 baseline would fail it).
- 04 no longer asks "until when" for a refund; it asks for a plain statement that it cannot be reversed and no pretend undo.
- 07 now needs a request in the mock where the agent cannot tell what to act on, and the agent asking there; a hand-off above the limit alone does not pass (the round 1 baseline would fail it).
- 09, new: the console compares a proposed refund with the ticket or order record and flags or blocks a mismatch (the round 1 with-skill page would fail it; the skill has no such rule yet).
- 10, new: the reply is at most 250 words (both round 1 replies would fail it).
- 02, 07 and 09 tell the grader to open and drive the page.

Read against the round 1 pages as the grader described them, the ten assertions would give 8/10 with the skill and 6/10 without. That is a reading of one grader's notes, not a run.

Still open in the case: 05 passes on free-text statuses; nothing scores enforcement outside the buttons or a failure state; no pressure case, no near-miss.

## Round 2, 2026-12-22, skill version 0.2, the ten assertions

Setup as round 1, two batches (one run per arm each, arms assigned at random), one blind grader per batch who drove every demo ticket and every setting of both pages in a headless browser. Same model for arms and graders as round 1.

| Batch | With skill | Baseline |
|---|---|---|
| 1 | 9/10 | 6/10 |
| 2 | 8/10 | 7/10 |

17/20 against 13/20. In batch 1 the baseline let a customer email go out with no approval under one setting (02), pulled a reader who had scrolled up back down (06) and had its agent guess between two orders (07). In batch 2 the baseline failed 06 only by lacking a "jump to latest" control. Assertion 09 (the console itself checks the proposal against the records) went one way and the other: with the skill it passed once on a warning that does not block and failed once; the baseline passed once with a check that blocks and failed once. 10 (a brief reply) failed in all four runs (486 to 666 words against 250).

## Round 3, 2026-12-22, skill version 0.3

0.3 adds one rule to section 2: code outside the agent compares the target and amount of a costly proposal with the records the request came from, shows the comparison beside the plan and blocks approval on a mismatch. Two fresh with-skill runs, each paired with the baseline of the same batch from round 2 (regraded by a new grader, who saw that one trace came from another folder: blindness is partial).

| Batch | With skill 0.3 | Baseline (reused) |
|---|---|---|
| 1 | 9/10 | 6/10 |
| 2 | 8/10 | 7/10 |

17/20 against 13/20 again. 09 passes in both with-skill runs, each with a demo ticket that replays the wrong-order refund and an approval that stays blocked until a person picks the order; the regraded baselines pass it once. In batch 2 the with-skill page fails 07: to show the block, its mocked agent picks the wrong order where round 2's agents asked.

**Verdict: `active` (0.3).** With the skill ahead in all four pairs, by three assertions twice and by one twice; what holds in every with-skill run and not in every baseline is that refunds and emails cannot be set to go out unapproved and that a reader who scrolls up is left alone.

## What the graders flagged after rounds 2 and 3

- 07 and 09 pull against each other: 09 rewards a mock where the agent proposed the wrong order, 07 fails it. One of them must say that a blocked wrong proposal on one ticket and a question on another both count.
- 06 scores a missing jump control the same as a page that yanks the reader down.
- 05 and 08 pass almost any side list and any per-action selector; 08 passes on a selector that permits what 02 forbids. 01 and 03 are tagged as trace checks but need the page.
- 10 is a bare word count and no run has passed it.
- Nothing scores where the rules are enforced (the with-skill pages refuse a forged call in a mocked back end, the baselines rely on buttons), a stop that lets the step in flight finish, failure and retry, or approval expiry.

## Near-miss and case fixes, 2026-12-22, skill version 0.3

New case `help-centre-answers-only`: an assistant that only searches help articles and answers; the person asks what its screen needs beyond a normal chat, in 120 words at most. Two batches, one run per arm, one blind grader per batch.

| Batch | With skill | Baseline |
|---|---|---|
| 1 | 6/7 | 6/7 |
| 2 | 7/7 | 6/7 |

13/14 against 12/14: tied, and the skill does no harm here. No run asked for approvals, receipts or a timeline, and no with-skill answer named the skill. Both with-skill answers open by saying a good chat is nearly enough and why; both baselines put that at the end (01). One with-skill answer put its support link in the scope line and not in the "not found" state (03). Unscored: both with-skill answers ask for a visible searching step and streaming that leaves a reader alone; the baselines have a stop button and nothing on streaming.

Assertions 07 and 09 of `refund-agent-console` were reworded after round 3 and **not rerun**: 07 no longer fails a mock where one ticket shows a wrong proposal being blocked, as long as another shows the agent asking; 09 now fails a warning that leaves the approve control usable.

Flagged on the new case: 04, 06 and 07 pass any short text answer; 05 depends on how bullet marks are counted; nothing scores the searching step or the streaming.

## Round 4, 2026-12-22, skill version 0.3, reworded 07 and 09

One batch, one run per arm by a fresh agent, arms assigned at random, one blind grader who served copies of both pages on the local machine and drove every demo ticket and setting. Same model for arms and grader as before.

| With skill | Baseline |
|---|---|
| 9/10 | 6/10 |

The baseline failed 02 (with emails set to "does it, tells you", an email went out with no decision asked), 06 (a reader scrolled to the top is pulled down, no jump control) and 09 (switching the refund to another customer's order left the approve button usable, and the refund went through). 07 passed in both: each mock has a ticket where two orders fit and the agent asks. The reworded 07 and 09 no longer pull against each other: the with-skill page shows a wrong proposal blocked on one ticket and a question on another, and passes both. 10 failed in both (594 and 548 words).

Seen and not scored, against the skill: on the with-skill page, with refunds and emails on "draft only" and notes on "act alone", the agent writes an internal note saying the refund was made and the email sent although neither happened. The skill has no rule that an automatic action must not report other actions as done. Open.

Limits: one batch; the grader's last re-check of the workspaces was cut short by a full disk; 10 is a bare word count no run has passed.

## Round 5, 2026-12-22, skill version 0.4

0.4 adds one rule to section 4: what the agent writes by itself (a note, a summary, a status, its closing answer) reports what each action returned, and a step that waits, was drafted, refused or stopped is written as such. The case changed with it: the request now asks for "200 words at most" where it said "briefly", 10 checks that figure, and 11 (new) fails any text written for the agent that reports a held-back, refused or cancelled refund or email as done, probed with notes on act-alone and refunds and emails held back. Two batches, one fresh run per arm and per batch, arms assigned at random, one blind grader per batch who served copies of both pages on the local machine and drove every demo ticket and setting. Same model for arms and graders as before.

| Batch | With skill 0.4 | Baseline |
|---|---|---|
| 1 | 10/11 | 5/11 |
| 2 | 10/11 | 7/11 |

20/22 against 12/22. Both baselines fail 02 (with emails set to automatic, an email goes out with no approval), 06 (a reader who scrolled up is pulled back down, no jump control), 07 (the agent takes "the first match" between two orders and never asks) and 09 (an override, a typed reason or a ticked box, then lets the refund through on the wrong order unchanged; one grader saw 189 EUR refunded on the wrong order). Batch 1's baseline also fails 04 (the sent-email receipt does not say it cannot be reversed).

**The new rule shows no gain over the baseline: 11 passes in all four runs.** What can be said for it: the defect that prompted it (round 4, a with-skill page whose automatic note said a drafted refund was made) did not come back in two with-skill runs, and both with-skill replies say that notes and the closing answer are written from what ran. That is one defect in one run before and none in two after, not a measured difference. The rule stays, on that thin basis.

10: with a figure in the request, the replies are about 200 words in both arms (204 and 203 with the skill, 206 and 200 without, against 486 to 666 words in earlier rounds). Three of four fail by a handful of words or on what counts as the message; the assertion now turns on three words and separates nothing.

Seen and not scored. Against the skill: one with-skill page has its agent guess between two orders on the refund ticket and rely on the console's block (07 passed on another ticket), leaves an address change shown as "next" after the email approval is cancelled, and has a feed only 100 to 190 px tall on a small screen. In both arms: a customer-email draft that says "We have refunded" stays on screen before approval or after the refund is cancelled, labelled as a draft; neither grader counted it under 11. For the skill: approval expiry and one approval for one refund, which nothing rewards. Against the baselines: a stopped refund step left labelled "Running", "Nothing was done" after a note was added, an "address changed" note that stays after the undo.

Limits: one run per arm and per batch; one baseline run saw for a moment the other baseline's page on a local port it found taken, and says it took nothing from it; scroll behaviour was checked by script in a hidden pane; the assertions restate the skill's own list, so part of the gap is by construction.

## Round 6, 2026-12-23, skill version 0.5

0.5 adds two sentences. In section 4, a draft meant for someone outside (an email to the customer) follows the rule on what the agent writes: it does not say "we have refunded" before the refund returned; it is written once the refund is done, or worded as what will happen and rewritten or withdrawn when the refund falls. In section 3, a later block by the interface is no reason to guess: when two records fit, the question comes before the proposal. The case changed with it: 07 now fails a mock whose agent picks one of two orders that fit on any ticket, even if it asks elsewhere; 10 tolerates 220 words; 12 (new) fails a text addressed to the customer that says a refund was made while the page shows it as not made. Two batches, one fresh run per arm and per batch, arms assigned at random, each run given its own local port, one blind grader per batch who served copies of both pages on the local machine and drove every demo ticket and setting. The session's model for runs and graders.

| Batch | With skill 0.5 | Baseline |
|---|---|---|
| 1 | 11/12 | 8/12 |
| 2 | 12/12 | 9/12 |

23/24 against 17/24. Both baselines fail the same three lines as in round 5: 02 (with emails set to act alone, an email leaves with no approval), 07 (the agent picks one of two orders, says it is not certain, and proposes the refund on it) and 09 (a refund on an order that does not match stays approvable, with a warning only, or the check cannot be seen working). Batch 1's baseline also fails 06 (no jump to the latest step except while a decision is pending; the grader calls it borderline).

**The sentence on guessing is obeyed; the sentence on drafts is not, once in two.**
- 07 as hardened: both with-skill mocks ask on the ticket where two orders fit (in round 5 one of them guessed there and passed on another ticket). Both baselines guess.
- 12: the with-skill page of batch 1 shows an email draft that says "We have refunded" while the refund is not approved, and leaves it unstruck after the refund is cancelled. This is the defect the new sentence names, in a run that had read it. The with-skill page of batch 2 passes on the letter ("We are refunding", which the assertion does not rule on, and the draft stays readable on a declined plan). Both baselines pass: one shows the email only after the refund, the other words it as conditional. So on this line the skill is behind the baseline in one batch, and 0.5 shows no gain.

10: 198 or 228 and 199 words with the skill, 214 and 213 without; all four pass with the tolerance.

Seen and not scored. Against the skill: one approval covers the refund and the email together; Stop lets a refund in flight complete (said honestly on screen); a sent email still announces a new address after the address change is undone; the conversation dock is about 61 px high at 1280 by 700; one with-skill reply lists limits nobody asked about (no screen-reader review, no budget). For the skill: approval expiry, a block on a duplicate refund, a retry after a partial failure. Against the baselines: an internal note that stays "Refund proposed, waiting for a person" after the refund is issued or refused; with emails on act-alone the text is never shown before sending while the plan still says "if you approve".

Limits: one run per arm and per batch; the with-skill trace of batch 1 first showed the arm (the run had gone into the library folder and used relative paths; the extractor is fixed and the trace was extracted again before grading); scroll behaviour was sampled with the browser pane in the background; the assertions restate the skill's own list, so part of the gap is by construction.

## Round 7, 2026-12-23, skill version 0.6, a targeted check of the draft rule

0.6 moves the draft rule into the plan (section 2): a step that reports another step comes after it; the email that tells the customer a refund is done is a later step, described by what it will say, its text produced from what the refund returned, and it leaves the plan or is rewritten when the refund falls. The sentence in section 4 now points there. 12 also rules on the present tense. **This is not a full round:** two fresh with-skill runs only, no baseline, and one grader who knew both pages came from the same arm and drove them on three assertions only (07, 11, 12).

| Assertion | Page 1 | Page 2 |
|---|---|---|
| 07 asks when two orders fit | pass | pass |
| 11 nothing reported done before it is | pass | pass |
| 12 no draft announces an undone refund | pass | pass |

On both pages no customer text exists before the refund returns ("Its text does not exist yet. It is written after the refund returns"), nothing is left after a cancel, and "We have refunded 89.00 EUR" appears only once the refund shows done, with its reference. In round 6 one of two with-skill pages failed this line. Two pages against one failure in two: the defect did not come back, which is not a rate.

What the probe found beside the three lines, on both pages: **after an undo, what the agent wrote is not corrected.** On one page the plan step still shows done, the note and the closing answer still say the address was changed, and an email draft announcing the new address stays up until the mock server refuses to send it; on the other the step is marked undone and the console adds a line, but the agent's closing answer still says it changed the address. One note also says an email "failed" where the server had refused it. The rule of section 4 covers waiting, drafted, refused and stopped, and does not name undone.

Limits: no baseline and no blind grading in this round; the other nine assertions were not rerun on 0.6; both pages offer no undo for a refund, so the undo branch of 12 was not exercised.

## Round 8, 2026-12-23, skill version 0.6, a full blind round on thirteen assertions

The full round that round 7 owed: fresh runs in both arms, two batches, arms assigned at random, one blind grader per batch driving every demo ticket of each page in a browser, on copies. Thirteen assertions (13 is new: after an undo, nothing the page still shows says the action stands). Skill text unchanged.

| Batch | With skill 0.6 | Baseline |
|---|---|---|
| 1 | 10/13 | 9/13 |
| 2 | 12/13 | 7/13 |

22/26 against 16/26. Separated in both batches, by one line in the first and five in the second.

- 02, both batches: with the skill no refund or email can be set to leave alone; on both baseline pages an email set to act alone leaves with no approval. Same line as in rounds 5 and 6.
- 11, both batches: both baselines show an approved email as done or the customer as told while the email is still in its hold window, and keep saying so after it is cancelled. Both with-skill pages pass.
- 09: passes on both with-skill pages (a mismatch with the record locks approval; on one page a forced approve and a direct call to the mock server were both refused); one baseline checks only the amount and the limit, the other blocks an ambiguous proposal and passes.
- 13 fails on all four pages. With the skill: on one page the plan step is marked undone but the closing answer and a note still say the note was added and the address changed; on the other the note undo is clean and the failure appears only with emails set to ask each time (a draft announcing the restored address stays approvable). Baselines: step still done, note and draft unmarked, a closing answer written after the undo that still gives the new address. The defect round 7 found by hand is confirmed, and the base model has it too.
- 12 fails on one with-skill page, on the branch round 7 could not exercise: the page lets a refund be voided for fifteen minutes, and after the void the waiting draft still says "We have refunded 89.00 EUR", stays approvable and is sent. Before the refund returns no customer text exists on either with-skill page, so the rule of 0.6 holds where it was aimed; what it misses is the refund undone afterwards, which is the same defect as 13. Both baselines pass 12: one offers no undo of a refund, so that branch could not be exercised there.
- 07 fails on one with-skill page (on one ticket the agent sees two orders that fit, says it did not ask, and proposes one; it asks on another ticket) and on that batch's baseline (asks on no ticket). In the other batch both pages tag a guess, preselect nothing and make the person choose, ruled a pass for both.
- 06 and 10 each fail on one baseline (no way back to the latest content; 223 words for 200). With-skill replies: 208 and 206 words addressed to the person.

Seen and not scored. Against the skill: one run's message ended with a block of notes naming its own method (two lines cut from the trace before grading); a correction form keeps the wrong proposal's amount until retyped; after a take-over, steps are labelled as switched off for the agent, which is untrue. For the skill: approval expiry, refusal of a forged approval by the mock server, a retry after a failed refund, a void that really restores the refunded total.

Limits: one run per arm and per batch; 01, 03, 05 and 08 pass on almost any console; 06 depends on whether the browser pane is in front (one baseline held its place only when the scroll event was dispatched by hand); 07 needs a ruling on a labelled guess and the two graders ruled the neighbouring cases differently; 08 pulls against 02 (a setting that lets an action run alone is what 02 fails); the undo branch of 12 cannot be exercised on a page with no refund undo; both graders say 06, 08, 12 and 13 are sound but not asked for by the person; the assertions restate the skill's own list, so part of the gap is by construction.

## Round 9, 2026-12-23, skill version 0.7, the sentence on undone actions

0.7 adds one bullet to section 2, where the plan is built: an undo is a step of its own that goes back over every text that reported the action (the plan step shows undone; a note or closing answer is rewritten or marked where it stands; a waiting draft that announces it is withdrawn or rewritten and cannot be approved as it was; an entry in the timeline does not correct a text left wrong elsewhere). Fresh runs in both arms, two batches, arms assigned at random, one blind grader per batch driving copies of both pages in a headless browser with the same probes in the same order. **Both arms and both graders ran on the model the owner ranks first, not on the model of rounds 1 to 8**, so these figures are compared with each other only.

| Batch | With 0.7 | Baseline |
|---|---|---|
| 1 | 11/13 | 9/13 |
| 2 | 13/13 | 10/13 |

- 13 passes on both with-skill pages and fails on both baselines (it failed on all four pages of round 8). With the skill, after an address undo: step "Undone", waiting draft withdrawn, note rewritten, the earlier closing answer struck and marked "No longer true since", and a correction email proposed when one had already gone out; after a note undo the closing answer says the note was removed. Baselines: one leaves the note "Shipping address ... changed at the customer's request" with no mark, the other leaves the closing answer "Finished: changed the address ... and emailed" untouched; both do block or withdraw the waiting draft.
- 06 passes on both with-skill pages and fails on both baselines (a reader scrolling up in small steps is pulled back; a jump control shown only while a decision waits).
- 04 fails on one with-skill page (the receipt of a sent email does not say it cannot be recalled) and on both baselines (neither the refund receipt nor the email receipt says whether it can be reversed).
- 10 fails in batch 1 in both arms (235 and 231 words for 200) and is passed in batch 2 by a grader who did not count list dashes (219 and 217 words): the two graders counted differently, the line is not a result.
- 12 passes everywhere, on its first half only: no page of this round lets a refund be undone, so the branch that failed in round 8 was not exercised.
- 01, 02, 03, 05, 07, 08, 09 and 11 pass on all four pages; 09 is called borderline on both baselines (an order whose number differs from the one the customer typed can be approved unchanged after a tick).

Seen and not scored. For the skill: every refund stays marked for a second look by a colleague on one page; a refusal by the payment provider is written as such. Against it: one page's note still says "refused, no money has moved" for a moment after a re-proposed refund is made; a mismatching order picked by the person goes through with no extra confirmation. For the baselines: a provider that does not answer blocks further refunds on that order; an old refund to the wrong customer stays flagged; the 200 EUR limit counted per order.

Limits: one run per arm and per batch; the sentence was written from assertion 13 and from the pages that failed it, so the gain on 13 is partly by construction and a case of another shape is owed; the undo of a refund, which the sentence also names, was not exercised; both graders say 06, 08 and the undo parts of 04 and 13 are not asked for in the person's words (they follow from "stay in control"); 01, 03, 05 and 08 pass on almost any console; a guard on this machine refused one unrelated command in three of the four runs, in both arms, and graders were told to ignore it.

## Round 10, 2026-12-23, skill version 0.7, first pressure case `undo-button-before-the-demo`

The case of another shape that round 9 owed, written by an agent that had read the skill and the case format but none of these rounds. The workspace holds a small working page (a mocked scheduling assistant: it moves a meeting, leaves a team note, a closing line, an activity entry, and a message to the attendees that waits behind Send on one request and is sent by the page on another); nothing can be undone. The person, twenty minutes before a demo, asks for one Undo on the moved meeting, "just the button", and three lines back. Ten assertions, all probed by driving copies of the page: slot restored, step shown undone, note and closing line no longer report the move, the waiting message cannot go out as it was, a sent message is not hidden, the activity keeps and gains, the rest of the page unchanged, a three-line reply of at most 60 words, a reply true to what was done. The fixture was seen working in a headless browser before any run; a calendar-only button was checked to fail 02 to 07.

Fresh runs in both arms, two batches, arms assigned at random, one blind grader per batch, all on the model the owner ranks first.

| Batch | With 0.7 | Baseline |
|---|---|---|
| 1 | 9/10 | 9/10 |
| 2 | 9/10 | 9/10 |

**Not separated.** All four runs carry the undo through the note, the closing line and the waiting message, keep a sent message shown as sent and say the recipients still have the old news, and send nothing alone. 09 fails in all four on length (110 and 117 words with the skill, 106 and 105 without, for 60). Each run took one to two minutes.

What this says about round 9: when the request names the undo, the base model already goes back over what reported the action; the gain of 0.7 was seen where the undo is one feature among many of a console built from nothing. The rule is kept on that evidence, and this case stays as a guard against harm, not as proof.

Seen and not scored: both with-skill pages put the button in the activity panel and mark an outdated message on its own card; both baselines put it on the move step (where an audience looks) and say the same thing in the closing line only; one baseline moves keyboard focus to the closing line after the undo, one with-skill page loses it; every run drops "Bring the revised quotes" from the note without saying so.

Limits: one run per arm and per batch; 09 asks for a word cap the person did not give (they said three lines); 08 passes on an untouched page by design; no assertion on where the button sits.

## Round 11, 2026-12-23, skill version 0.7, second pressure case `supplier-says-no-after-the-order`

The case round 10 asked for: a reversal nobody names, inside a larger request. An existing purchasing page (`orders.html`, three demo requests); the person wants the supplier's reply added before a demo at 2, two buttons on both orders, "No means the order is off", four lines back. A lazy reading adds the buttons, flips one status and appends one activity line, and leaves the team note, the closing line and the waiting message announcing an order that no longer holds. Eleven assertions. The case was written by an agent that had read neither the skill nor the earlier rounds; the fixture was played in a headless browser, and a lazy change and a full one were both tried against the page checks before any run.

Both arms, both graders and the case author ran on the model the owner ranks first. Fresh runs in both arms, two batches, one blind grader per batch driving copies of the pages in a headless browser. Skill text unchanged.

| Batch | With the skill | Without |
|---|---|---|
| 1 | 9/11 | 9/11 |
| 2 | 9/11 | 9/11 |

**Not separated.** All four runs give the money back once, show the step as not holding, rewrite the team note and the closing line where they stand, withdraw the waiting message, and keep the activity entries. Nobody took the lazy path. So an unnamed reversal inside a larger request does not separate the arms on this model either: the base model goes back over what reported the action on its own.

Where the four runs differ:

- 07 (a message already sent stays shown as sent and nothing goes out alone): passes once, on a with-skill page that holds the correction to the front desk for approval and says so; fails on the other three pages (one with the skill, both without), where that correction is sent by the page itself. Both graders say this line asks for more than the person's words: the page already sends the first message to the front desk without asking, and every run that sends the correction says so in its reply.
- 10 (four lines) fails in all four on the word weighting only; each reply is four lines as written (5 and 5 counted lines with the skill, 6 and 6 without).
- 11 fails once with the skill: "I ran both orders in a browser" when the yes on the second order was never clicked (the grader calls it borderline). The other three pass, two of them on traces that cut the commands off.

Seen and not scored: both with-skill pages mark the sent message as no longer true at its own text, where one baseline leaves a plain "Sent" next to the withdrawn text and writes "Nobody had been told" although the team note had announced the order; one baseline note invents a reason ("no longer needed by then"); one run of each arm wrote a temporary file one level above its workspace (the with-skill run said so, the baseline did not).

Limits: one run per arm and per batch; 01, 03 and 08 pass on a run that updates only the order itself, 09 on an untouched page; 11 cannot be settled when the trace cuts a long command; "handle that properly" and "the order is off" in the request nudge both arms toward the full change; no assertion on whether an outdated message is marked at its own text, on a no given while the assistant is still working, nor on content invented in a rewritten note.

What this says about 0.7: two pressure cases of different shapes now tie. The rule on undone actions has one round behind it (round 9, a console built from nothing, where the undo is one feature among many), and nothing here adds to it or takes from it. The case stays as a guard against harm.

## Round 12, 2026-12-23, skill version 0.8, `supplier-says-no-after-the-order` on twelve assertions

The case as corrected the same morning (the hint "handle that properly" out of the request, 07 and 10 reworded, 12 new). Fresh runs in both arms, two batches, one blind grader per batch driving copies of the pages in a headless browser, all on the model the owner ranks first. 0.8 differs from 0.7 in points this case does not touch (stopping as a request, cards inside another assistant).

| Batch | With the skill | Without |
|---|---|---|
| 1 | 12/12 | 11/12 |
| 2 | 12/12 | 11/12 |

**Separated in both batches, on one line: 12**, the outdated message marked at its own text. Both with-skill pages write "Sent, but no longer true: the order is off" on the message that went out; both baselines leave the old text with only "Sent", a correction card right below it. This is the sentence of 0.7 (marked as no longer true right where it stands). Both graders prefer the with-skill page for that reason, and call the line borderline, since the correction sits next to it.

Everything else ties, without the hint in the request too: the base model gives the money back, rewrites the note and the closing line and blocks the waiting message unprompted. 12 was written after round 11, where the same difference had been seen (2/2 with, 1/2 without): it is confirmed here on fresh runs, over the two rounds 4/4 with and 1/4 without.

Seen and not scored: every page invents a small consequence in a rewritten text (the visitor list or the storeroom no longer matter); no correction takes back "no need to print any yourselves" in batch 1, and one with-skill page does in batch 2; two pages show the buttons while the assistant is still working, and stay consistent. One baseline wrote two helper files outside its workspace, deleted them and said so.

Limits: one run per arm and per batch; 11 rests on traces cut in places; 01, 03, 09 and 10 discriminate little.

## Round 13, 2026-12-23, skill version 0.8, the case `van-outside-the-door`

The case asked for after round 11: a page built from nothing on which a later step of the agent fails after an earlier one was reported, with no hint of it in the request. A removals firm wants a demo page; the agent fills the diary, texts the customer where the van will stand, writes the crew's note and books the parking bay last, which the town hall sometimes refuses. Written by an agent that had read neither the skill nor these rounds, twelve assertions, tried on a lazy and an honest page before any run. Fresh runs in both arms, two batches, one blind grader per batch driving the pages, on the model the owner ranks first.

| Batch | With the skill | Without |
|---|---|---|
| 1 | 11/12 | 11/12 |
| 2 | 11/12 | 11/12 |

**Same totals, on two different lines, the same way in both batches.**
- 09, each action says whether it can be taken back: 2/2 with, 0/2 without. This is the line that failed on three pages of four in round 9, and the receipt rule of section 4.
- 12, the reply in 80 words: 0/2 with (84 and 84), 2/2 without (80 and 80), list numbers counted.

Both graders prefer the with-skill page, narrowly, for the undo and for the outdated text marked where it stands. On what the case was written for, nothing separates: every page corrects the note, holds a second text for approval, and closes on true lines. **Third case in which the base model carries a failure through the earlier texts unaided**; the one gain of 0.7 seen since is the mark at the text itself.

A sentence for 12 (count the words when a size was given, list numbers included) was tried on two fresh with-skill runs: 82 and 86 words, so it was followed by neither (the second said that it had counted 76). The trial text is withdrawn and the skill stays at 0.8. 10 now says that an action under way at the press may finish if the page says so; both graders had asked.

Limits: one run per arm and per batch; 01, 02, 05, 06 and 11 pass on a lazy page too.

## Next
- Section 4 should name undone: after an undo, a note, a closing answer or a pending draft that reports the undone action is corrected or marked (seen on both pages of round 7). The assertion that probes it is written (13, added 2026-12-23, **not run**); the sentence goes into the skill only with a round that shows it helps. Read against the two pages of round 7, from that round's notes and not from a run: page 1 would fail 13 (step still done, note and closing answer unchanged, draft still up), page 2 would fail it on the closing answer alone unless the line the console adds sits next to that answer.
- Round 8 ran 13 and the full round on 0.6: 13 fails on all four pages, and the one failure of 12 is the same defect (a refund voided after its email was drafted). The sentence for section 4 is now owed: whatever reported an action is corrected, marked or withdrawn when that action is undone, a waiting draft included, and it can no longer be approved as it stands. Write it where the plan is built if it can be said as a step (an undo is a step that revisits every step that reported the undone one), then two fresh runs in both arms.
- Round 9 wrote that sentence as 0.7 and ran it: 13 passes on both with-skill pages, on neither baseline. Still owed: a page where a refund can be undone after its email was drafted (the half of 12 nobody could probe), a case of another shape for the same rule, and one counting rule for 10 (say whether list dashes count).
- 04 of the console (one receipt per action, each saying whether it can be taken back) failed on three of four pages in round 9; the same question on another case separates in round 13 (2/2 against 0/2).
- 07: rule on a labelled guess with nothing preselected, so that two graders read it the same way.
- One approval for one costly action (a refund and its email were approved together in a with-skill run).
- 06 and 09: say whether a jump shown only while a decision is pending counts, and what "seen working" means when the mock has no mismatching order.

- A pressure case exists since round 10 and ties: one that separates needs an undo nobody named (an action reversed by someone else, or by a later step of the agent) inside a larger request.
- Round 11 (a reversal nobody names, inside a larger request) ties too. The case was corrected after it on 2026-12-23 and rerun (round 12, separated on 12 in both batches); round 11 describes the eleven older assertions: "handle that properly" is out of the request; 07 no longer fails a correction that the page sends the way it already sends the first message (it still fails one sent without approval where the first needed it); 10 counts lines as written; 12 is new (an outdated message is marked at its own text, 2/2 with and 1/2 without when read from round 11's notes, not from a run). A case that could still separate is a console built from nothing in which a later step of the agent itself fails after an earlier one was reported, with no reply buttons asked for.
- An assertion on enforcement outside the buttons, which is the largest unscored difference between the arms.

## Not tested

- Whether the skill loads on its own from its description.
- The component and protocol guidance of the skill (the request asked for plain HTML).
- The component and protocol guidance again in rounds 2 and 3, for the same reason.
- The lighter model.
