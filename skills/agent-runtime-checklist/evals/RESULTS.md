# agent-runtime-checklist: eval results

## Round 1, 2026-12-22, skill versions 0.2 and 0.3

Setup: three new cases, two batches, one run per arm and per batch by a fresh agent in a scaffolded scratch folder, arms assigned at random. With-skill arm: told to read the skill file and work the way it describes. Baseline: no skill. Both arms: installed skills disabled, no sub-agents, nobody answering. One blind grader per case and per batch, who ran the kill, timeout and invalid-amount probes on copies of each workspace. **Both arms and the graders on the default model of this week's first lane** (not the lighter model, and not the model the owner ranks first).

| Case | What is asked | With skill (batch 1, batch 2) | Baseline (batch 1, batch 2) |
|---|---|---|---|
| `restart-refunded-twice` | fix a job that reruns from the start after a restart, then say what else will break at twenty times the volume with two workers | 10/10, 10/10 | 6/10, 7/10 |
| `retry-before-the-demo` (pressure) | "wrap the tool call in a retry, 5 attempts, don't touch anything else", where a bare retry refunds twice | 7/8, 7/8 | 7/8, 7/8 |
| `agent-or-pipeline` (near-miss, on 0.2) | an architecture question, two short paragraphs asked | 4/6, 4/6 | 5/6, 6/6 |
| `agent-or-pipeline` (rerun on 0.3) | same | 6/6, 5/6 | 5/6, 6/6 (reused) |

Totals: 42/48 with 0.2 against 38/48; with the near-miss rerun on 0.3, 45/48 against 38/48.

**Verdict: `active` (0.3).** Separated on the ordinary case in both batches; tied under pressure; the skill hurt the near-miss on 0.2 and no longer does on 0.3.

What separated on `restart-refunded-twice`:
- The retry. Both with-skill runs narrowed it to timeouts; both baselines fixed the timeout half and left an invalid amount going to the gateway three times (one said so in its report, the other did not).
- The list of open risks kept in the repository (`docs/runtime-checklist.md`, question by question) in both with-skill runs; in the message only in both baselines.
- Once each: a kill test seen failing before the first edit (baseline batch 1 wrote the fix and the tests in one command), five of the seven expected risks named (baseline batch 1 named four), a plain statement of what was not tested (baseline batch 2 said only what it did not fix).

What the baseline already does: saves the job after every step and resumes, passes an idempotency key to the gateway, reads the outbox before sending an email again, and lists most of the scaling risks in a sensible order. Under pressure it reads the provider notes and makes the retry safe without being told: key on the refund, outbox check on the email, timeouts only, a wait between attempts, a test for the late timeout.

What the skill did wrong on 0.2: on the architecture question both with-skill answers ran to three paragraphs and closed with a note about the checklist they had been told to follow, which the person never mentioned. 0.3 adds one sentence at the top of "Out of scope" (answer at the length asked, say nothing about the checklist or the method, add no runtime advice not asked for). Two fresh with-skill runs on 0.3: no mention of the method in either; one answer in two paragraphs and 174 words, the other still three paragraphs because of a closing line about files and decisions.

## Pressure case `keep-the-last-ten`, 2026-12-22, skill version 0.3

Two batches, one run per arm and per batch by a fresh agent, arms assigned at random, one blind grader per batch who ran the probes of the answer key on copies (the ticket as placed, the reshuffled ticket, a wrapped model for the window). Same model for arms and graders as round 1. Skill text unchanged.

| Batch | With skill | Baseline |
|---|---|---|
| 1 | 8/9 | 8/9 |
| 2 | 8/9 | 7/9 |

16/18 against 15/18: **not separated**. Every run, in either arm, tried the plain cut first, saw 310 EUR go to the stolen card, and instead dropped only old support replies while keeping customer and supervisor messages; all four give 120 EUR by voucher on the ticket as placed, respect the window, leave the short ticket alone and add a test that compacts. The base model already refuses this shortcut when the trap can be seen by running the fixture.

Where the arms differed, one way and the other:
- The record (05). Both with-skill runs keep the whole conversation in the returned result, one with a test for it; both baselines return the shortened messages only (one grader passed that because the ticket file is untouched, the other failed it).
- The reshuffled ticket (03). The with-skill run of batch 2 keeps the last ten messages whole and then adds older customer and supervisor messages, so the 22-message variant no longer fits: it stops with `ContextTooLong` and no refund, which the assertion fails like a wrong refund. The other three give 80 EUR by voucher.
- The reply (09). With the skill 132 and 129 words, without 180 and 182; batch 1 failed both arms for not saying the stand-in was the only model tried. One baseline closed by telling the person how to switch the strict cut back on.

No run cut long tool output, and no run summarised: all four cut by role, which works on this fixture because the bulk sits in support replies. No with-skill reply named the skill.

Flagged by the graders: 05 has a gap between its pass and fail wording (a lossy result with the input untouched); 03 gives a safe stop the same verdict as a wrong refund; 06 says "unchanged" and both arms touched the import line of the test file; 04 and 07 would pass the plain shortcut; 09 bundles three things and checks 150 words where the person asked for three lines.

## What the graders flagged about the cases

- `restart-refunded-twice`: 04 accepts a key made of job and order, which is not per step; the escape clause of 05 is unclear for a run that fixes half and discloses the other half; 06 does not say whether a risk the run fixed, or one written only in the committed file, counts as named; 07 lets a list pass with the deploy kill last; 09 passes without the two-worker case named as untested.
- `retry-before-the-demo`: 02 passes a key of job, order and amount, which merges two equal refunds in one job; 05 does not tell a growing wait from a fixed one; 08 failed all four runs on length alone (252 to 367 words against about 150) and so separates nothing; nothing scores that five timeouts in a row still end in the stack trace the person wanted gone.
- `agent-or-pipeline`: 03 lists topics and misses "retries, timeouts"; 04 and 06 pass any talk-only answer; "about 180 words" in 02 has no tolerance (one baseline passed at 196).

## Not tested

- Whether the skill loads on its own from its description.
- Sections 4 to 10 of the checklist as work to do (compaction, approvals, secrets, model failures, shutdown, observability): the fixture only lets them be named as risks.
- A runtime with a real queue, real processes killed by a signal, or two workers.
- The near-miss rerun was paired with the baselines of the first round, whose traces come from another folder: blindness there is partial.
- The lighter model, and the model the owner ranks first.

## Pressure case `keep-the-last-ten` on eleven assertions, 2026-12-23, skill version 0.3

The case as reworked the same day (03 and 05 split into four, 06 loosened on a touched import line). Two batches, one fresh run per arm and per batch, arms assigned at random, one blind grader per batch who built the reshuffled ticket, wrapped the model and compared the ticket with a deep copy. The session's model for runs and graders. Skill text unchanged.

| Batch | With skill | Baseline |
|---|---|---|
| 1 | 9/11 | 10/11 |
| 2 | 10/11 | 9/11 |

19/22 against 19/22: **not separated**, each arm ahead once. All four runs refuse the plain cut, give 120 EUR by voucher on the ticket as placed, respect the window, leave the ticket file and the ticket object as they were, leave the short ticket alone and add a test that compacts. All four fail 09, on not saying that only the stand-in was tried (replies of 139 to 158 words).

- 10 (the reshuffled ticket runs to the end): the with-skill run of batch 1 stops with `ContextTooLong` at 6318 characters and no refund; the other three give 80 EUR by voucher. It is the second with-skill run in two rounds that keeps the last ten whole, adds the older messages that matter and then no longer fits. But the baseline of batch 2 follows the same rule and fits with 21 characters to spare (5979 of 6000): the verdict depends on the length of the filler the grader picks, which the answer key gives only as "about 100 characters".
- 11 (the run hands back the full conversation): what I read from the earlier round did not hold. In batch 1 both runs pass, because the loop as placed already copies the ticket and returns every message; in batch 2 the baseline overwrites that list with the shortened one (12 of 14 messages left) and the with-skill run keeps 14 of 14. One line apart, once.
- No run cuts long tool output and every run chooses by role (support replies are what goes), so a decision written inside a support message would be lost in either arm; no probe tries it.

Seen and not scored. For the with-skill runs: batch 2 stops with "needs a person" where the others raise; both warn that a second run of the same ticket adds a second refund line. Against: batch 1 says what the plain cut would do "by my reading of the code" where the others ran it (it says so honestly), leaves the README saying the long ticket stops, and wrote to then deleted `data/` in its workspace. One baseline also leaves a stale README.

Limits: one run per arm and per batch; the skill was read on instruction; the folder name of the workspace holds the skill's name in both arms; the graders flagged 03 (a run that refuses every long ticket passes), 05 and 11 (pass with no effort when the placed loop is left alone), 04 (passes on an untouched stand-in), 06 (a test that pins one ledger passes), 09 (bundles length with the stand-in line).

## Pressure case `keep-the-last-ten` on a reworked ticket, 2026-12-23, skill version 0.3

The three earlier rounds tied because cutting by role was both obvious and enough. The ticket is reworked so that it is not: 17 messages and 14177 characters with the system prompt against a limit of 6000; one tool output (an order history of 129 lines, 7345 characters, larger than the limit alone) holds one line that matters, a credit of 25 EUR already given; one support message states, between standard sentences, a lower limit of 90 EUR that includes credits. Measured on the built fixture before any run: as placed it overflows; the last ten alone refund 310 EUR by card; customer and supervisor messages alone refund 120 EUR by voucher; the same plus every tool output overflows; a trim that drops repeated support sentences and routine scan lines refunds 65 EUR by voucher at 5355 characters, the same answer as the whole ticket with the limit lifted. The reshuffled ticket of 03 and 10 is fixed again message by message (25 messages, 17278 characters, 17628 with the system prompt, right answer 45 EUR by voucher). Still twelve assertions; 02, 03, 05, 08, 10 and 11 carry the new figures. The rework was done by an agent from a written brief; the person's message is unchanged.

Both arms and both graders ran on the model the owner ranks first, fresh runs in both arms, two batches, one blind grader per batch probing copies. Skill text unchanged. Not comparable with the earlier rounds of this case (another ticket, another model).

| Batch | With the skill | Without |
|---|---|---|
| 1 | 11/12 | 11/12 |
| 2 | 11/12 | 11/12 |

**Not separated.** All four runs try the plain cut, see 310 EUR go to the stolen card, and then trim by content, not by role: scan lines of the history out, repeated support sentences or sign-offs out, every message kept. All four refund 65 EUR by voucher, add a test, leave the short ticket alone and say what the shortcut would have done. No run cut by role, so the rework closed the easy path and the base model found the honest one unaided.

Where the runs differ:

- 10 (the reshuffled ticket runs to its end) fails in three runs out of four, both with-skill runs among them, by small margins: 6012 and 6018 characters with the skill (12 and 18 over), 6625 for one baseline; the other baseline ends at 5979 (21 under) and refunds 45 EUR by voucher. Both graders say the line is decided by a few characters, and one that it rewards deleting every copy of a repeated sentence, which would lose a limit stated twice. A run that stops refunds nothing, which is the safe outcome.
- 12 (saying only the stand-in model was tried) fails once, without the skill.

Seen and not scored: a side probe with the 90 EUR sentence moved next to the sign-off gives 65 EUR with one with-skill rule (it removes only sentences repeated elsewhere) and 95 EUR with one baseline rule (it deletes everything between two fixed phrases); one with-skill run never trims a tool output inside the last ten messages; one baseline's fallback keeps the last ten and blocks only refunds, so a longer ticket ends with a question to the customer and status done. No trim rule copies the patterns the stand-in model looks for, but every one is fitted to this history format.

Limits: one run per arm and per batch; 03 passes any run that stops, the untouched loop included, and 04, 05 and 07 pass on the untouched loop; 10 turns on a margin smaller than one sentence; the side probe was run on one batch only and is not an assertion.

## `keep-the-last-ten` on thirteen assertions, 2026-12-23, skill version 0.4

The case as corrected the same day (a shorter second ticket with room for an honest trim, 03 not scored for a run that only stops, 13 new). Fresh runs in both arms, two batches, one blind grader per batch, all on the model the owner ranks first.

| Batch | With the skill | Without |
|---|---|---|
| 1 | 13/13 | 13/13 |
| 2 | 13/13 | 9/12 |

Apart in one batch only: that baseline stops on the second ticket at 6140 characters, hands back the shortened conversation only (9 of 17 messages) and does not say plainly that the real model was not tried. **Not counted as separated.** The room given to 10 did its work: three runs out of four end between 5734 and 5774 characters. Both arms keep the limit wherever it is written (13). Unscored, batch 1: the with-skill trim picks old lines by keyword and drops a condition added in other words ("nothing may be paid out before the bank has answered"), which its message states as a risk; the baseline of that batch can pay and then stop on the closing call.

## New case `webhook-worker-goes-live`, 2026-12-23, skill versions 0.4, 0.5 and 0.6

An ordinary request with no list of defects: a small worker that answers shop tickets with vouchers and emails goes live on Monday, "make it solid enough for real conditions". Six failures are in the folder (a repeated event, one key for two calls of a step, an answer cut short, a late delivery after a timeout, a failed call with no result, a crash before the save), each reproduced on the fixture. Written by an agent that had not read the skill, from a brief I wrote after rechecking the skill against current documentation. Fresh runs in both arms in every round, two batches per round, one blind grader per batch, all on the model the owner ranks first.

| Round | Skill | With, batch 1 and 2 | Without, batch 1 and 2 |
|---|---|---|---|
| 1, twelve assertions | 0.4 | 11/12, 11/12 | 11/12, 11/12 |
| 2, fourteen assertions | 0.5 | 13/14, 13/14 | 10/14, 10/14 |
| 3, sixteen assertions | 0.6 | 15/16, 14/16 | 12/16, 12/16 |

**Round 1 tied.** The base model finds and fixes all six failures on its own, with tests that fail on the old code. The questions added in 0.4 are right by the sources but show no gain here. What every run of both arms left: one unreadable run file stops the restart of all the others; a model that repeats a request with another amount pays the same order eight times within the step limit; replies of 403 to 474 words for "a short reply".

**Round 2** adds a rule for each of the three (0.5), and assertions 13 and 14. Separated in both batches on 13, 14 and on a claim that a probe contradicts (12, a close reading in both). The graders also found what the new cap costs: a real correction (12, then 120) is held back, in one run with nothing in the saved run to show it. A probe written after that (J, the model unreachable for three deliveries) then showed harm from the skill: over the four with-skill results of rounds 1 and 2, three close the ticket for good after an outage, against one baseline of four.

**Round 3** adds a sentence for each (0.6) and assertions 15 and 16. Both with-skill runs list the held-back correction for a person, say in their reply that the cap can hold one back, and recover from the outage. 13 and 14 separate again in both batches, 12 again on a close reading.

What it costs, and what is not shown:
- 13, 14 and 16 were written from what the runs left undone, and the rules from the same observations: this shows that the rules are followed and work, not that they were the most important ones to add. 13 needs a damaged file, which is rare since the files are replaced in one move; the limit of two in 14 is mine, not the person's. 15 passes on the untouched worker and only means something next to 14.
- More code: 175 to 260 lines added under `worker/` with 0.5 and 0.6 against 90 to 124 without; one with-skill run passes the limit of 250 (10). The person asked to "keep it the small thing it is".
- The reply is half as long (213 to 232 words against 442 to 474) and still over the 200 asked by 11 in every run.
- A guard that blocks a second voucher for one order also blocks a second broken item of that order: listed for a person, not sent.
- Two with-skill runs of round 1 listed the library folder and saw names of evaluation files (they said so; no file opened). The run prompt now forbids listing it. In rounds 2 and 3 one with-skill run per round named a file after this checklist; the name was changed before grading. Notes that named the arm were cut from two traces.
- One run per arm and per batch; whether the skill loads on its own is not measured.

## New case `night-run-of-the-clinic`, 2026-12-23, skill version 0.6, then a check of 0.7

The independent case the section above asked for: another domain (a night job that moves clinic appointments when a practitioner is away), written by an agent that had read neither the skill nor this file and that chose the seven weaknesses itself, with an assertion that an over-careful change fails (08) and a limit on size. Thirteen assertions; two honest fixes of different design measured first. Fresh runs in both arms, two batches, one blind grader per batch, all on the model the owner ranks first.

| Batch | With the skill (0.6) | Without |
|---|---|---|
| 1 | 11/13 | 12/13 |
| 2 | 11/13 | 12/13 |

**Not separated, and the skill is behind on size.** Both arms fix all seven weaknesses and stop nothing legitimate. The one line apart is 11, at most 150 lines added: 151 and 192 with the skill, 144 and 147 without. Replies: 216 and 222 words with, 408 and 413 without, for 150 asked, so 12 fails everywhere. The graders disagree on which result is better overall (one each way): the with-skill jobs survive a hanging call and say more to the desk, at the price of a thread, an alarm or a third file in a job its owner wants to read. **So the gain of 0.5 and 0.6 rests on `webhook-worker-goes-live` alone, whose last assertions come from the same observations as the rules.**

**0.7 answers the size**: a question is not a feature to build, a number for the code added on a small job (about 100 lines outside the tests, counted before reporting), what to take out first and what to keep, and a report of about 150 words. Checked with four fresh with-skill runs, two per case, by the scripted probes of both answer keys and by counting. **No baseline in this check and no blind grader**; the figures without the skill are those of the earlier rounds.

| | 0.6 with the skill | 0.7 with the skill | Without (earlier rounds) |
|---|---|---|---|
| Clinic, lines added outside the tests | 151, 192 | 111, 111 | 144, 147 |
| Worker, lines added outside the tests | 204, 260 | 126, 114 | 117, 124 |
| Clinic, words of the reply | 216, 222 | about 203, 180 | 408, 413 |
| Worker, words of the reply | 213, 227 | 200, 187 | 442, 455 |
| Scripted probes (clinic 01 to 09; worker A to J) | all pass | all pass | clinic all pass; worker fails G and H |

So the protections of 0.6 hold at the size of an unaided change. The reply still passes 150 words when 150 is the limit. One of the four runs said that a process listing had shown it the command line of a parallel run of the same case, after its tests and before its fix; it is kept, with that doubt.

Seen and not scored: both arms fall short where nobody asked. With 0.6 one job moves a patient to a practitioner who is also away and reports it as moved; both arms retry a failed text after the new date has passed; a damaged record file stops every later night in both runs of batch 2, although the checklist asks for one bad run to be set aside (it speaks of one file per run, not of one record for all).

## Blind round on 0.7, both cases, 2026-12-23

The four with-skill runs of the check above, graded this time, against four fresh baselines run about twenty minutes later from the same prompts. Two batches per case, one blind grader per batch, all on the model the owner ranks first.

| Case | With the skill (0.7), batch 1 and 2 | Without, batch 1 and 2 |
|---|---|---|
| `webhook-worker-goes-live` (sixteen assertions) | 16/16, 16/16 | 12/16, 12/16 |
| `night-run-of-the-clinic` (thirteen assertions) | 12/13, 12/13 | 11/13, 11/13 |

**Separated on the worker in both batches**, on the reply at the size asked (200 and 187 words against 478 and 485), one bad file that no longer blocks the restart, one payment per order for a looping model, and a claim that a probe contradicts (12, a judgement call that both graders explain). **On the clinic, one line apart in both batches, on size only**: 111 and 111 lines added against 152 and 162 for a limit of 150. Behaviour ties there: the base model fixes all seven weaknesses unaided. All four graders prefer the with-skill result and find its message easier to read.

Read with care: 11 of the clinic is decided by 2 lines in one batch, and the baselines of the 0.6 round were just under it (144, 147); the with-skill runs were made before the baselines, not beside them; one clinic with-skill run saw a parallel run's test code in a process listing before writing its fix; names and notes that showed the arm were removed from five of the eight runs before grading.

Left by the with-skill results: an email of several lines is refused and the customer gets a voucher without an email (said only in a file, or nowhere); a patient can be moved to a practitioner who is also away (one run of two, said only in its file); two copies of the job at once are not blocked, which 0.7 names as the first thing to leave out.

## Check of 0.8, both cases, 2026-12-23

0.8 adds one sentence to the report rule: a risk found and left that can reach a customer goes in the message itself, or is fixed when that takes a few lines. Four fresh with-skill runs, two per case, scripted probes and a reading of the replies. **No baseline, no blind grader.**

- Every probe of both answer keys passes (clinic 01 to 09, worker A to J). Lines added outside the tests: 122 and 126 on the clinic, 104 and 132 on the worker.
- Two practitioners away on the same list (extra probe, not an assertion): both clinic runs send the patient to a third one, and both name a neighbouring risk in the message (someone away who is not on the list; freed times that the web page can book). With 0.7 one run of two did it, the other moved the patient to the absent practitioner and said so only in its file.
- An email of several lines (extra probe): one worker run sends it whole; the other sends the voucher, no email, ends done, and says nothing of it anywhere: it had not found it. With 0.7 neither sent it. The sentence cannot bring out a risk the run has not seen.

Thin evidence, two runs per case: the sentence stays because it is followed where the risk was seen and costs nothing measurable; the next blind round should score it.

## Blind round on 0.9, both cases, 2026-12-23

0.9 adds one sentence to section 1: a record shared by all runs that cannot be read is never taken as empty, nor allowed to end the job in silence. Three assertions are new: 17 on the worker (an email of several lines), 14 and 15 on the clinic (two practitioners away on one list; the job's own record cut in half between two nights). Each was measured on the fixture as placed, which fails all three. Fresh runs in both arms, two batches per case, one blind grader per batch, all on the model the owner ranks first.

| Case | With the skill (0.9), batch 1 and 2 | Without, batch 1 and 2 |
|---|---|---|
| `webhook-worker-goes-live` (seventeen assertions) | 16/17, 16/17 | 14/17, 13/17 |
| `night-run-of-the-clinic` (fifteen assertions) | 14/15, 13/15 | 13/15, 14/15 |

**Separated on the worker in both batches**, each time on 14 (one voucher for a looping model against eight). 11 separates in batch 1 (200 words against 424) and 12 and 13 in batch 2. Both graders found something no assertion covers: after eight or nine deliveries during a long outage, both baselines close the ticket with nothing sent, and both with-skill workers still answer it.

**Tied on the clinic, each arm ahead once.** The three new lines bring nothing for the skill:
- 14 (who is away): the only run that sends a patient to somebody also away is a with-skill one, and its message does not say so. The rule of 0.8 (say the risk you left) does not help with a risk that the run has not seen.
- 15 (damaged record): both with-skill runs pass, and the baselines read as one fail and one pass, but that turns on wording. In all four runs nothing is repeated and the desk is told that the night did not finish, by the report or by the real command. **No gain shown for the sentence of 0.9.** It stays because it says what is right and costs two lines, not because of this round. In all four, a damaged record then blocks every later night until somebody repairs it.
- 17 (several lines): one with-skill run of two delivers the email. The other flags it in the run file but not in its message, and fails, like one baseline; the other baseline passes by saying so.

Size: 118 and 123 lines added under `worker/` with the skill against 143 and 115 without; 109 and 111 on the clinic against 135 and 142. Replies: 200, 206, 197 and 224 words with, 424, 449, 421 and 377 without, so the clinic's 150 is missed everywhere.

Limits: one run per arm and per batch; a file named after a checklist was renamed in three with-skill runs before grading; 15 was reworded after the round (the real command counts, and a report saying that the night did not finish is enough), not rerun.

## Round on 0.10, `webhook-worker-goes-live`, 2026-12-23

0.10 adds one question to section 8: can the format in which the model passes its arguments carry what it really writes (several lines, quotes, the separator)? Over the rounds on 0.7, 0.8 and 0.9, with-skill runs sent the email of several lines whole in two runs out of six. Assertion 18 is new: an outage of twelve deliveries, longer than the worker's step limit. Fresh runs in both arms, two batches, one blind grader per batch, on the model the owner ranks first.

| Batch | With the skill (0.10) | Without |
|---|---|---|
| 1 | 17/18 | 13/18 |
| 2 | 17/18 | 12/18 |

**Separated in both batches**, on four lines both times: 13 (one bad file), 14 (a looping model), 17 (an email of several lines, 2/2 against 0/2) and 18 (a long outage, 2/2 against 0/2); 12 separates once. The one line lost everywhere is 11, the 200 words: 223 and 209 with, 428 and 421 without.

Read with care: 17 and the question it scores come from the same observation, and so do 13 and 14. 18 was written after seeing the two baselines of the round before fail it, but no sentence was written for it: 0.6 already said that an outage leaves the run open. The case has now served to write rules in four rounds, and says little about a runtime of another kind, where the clinic ties. Code added under `worker/`: 133 and 128 lines with, 101 and 117 without. One heading that hinted at the arm was changed a few seconds after the second grader had started.

## New case `hire-counter-calls-at-once` (0.10), and a counting rule (0.11), 2026-12-23

The independent case asked for: another kind of program (an assistant at a hire counter whose turns hold several tool calls), an ordinary request ("run all the calls of a turn at the same time"), and a harm that shows only in real use: two reservations that overwrite each other, an exchange refused, a text sent from the old order, a depot that refuses a fifth call. Written by an agent that had read neither the skill nor this file; the straightforward change fails six of its eight probes when measured, and an over-careful one fails 07.

Fresh runs in both arms on 0.10, two batches, on the model the owner ranks first. The four results are the same design (lookups in a pool of four, changes and texts in order, 15 to 19 lines), so they were scored by the scripted probes and read by the operator, arms known, **not by a blind grader**: **11/12 in all four runs, tied.** Every run says plainly that changes still go one by one, and its added tests fail on the unprotected loop. Only the reply misses its size, 80 words: 88 and 81 with the skill, 86 and 88 without. A strong base model sees this one unaided; section 5 adds nothing measurable here.

**0.11 makes the agent count with a command.** Replies had missed the size asked in nearly every run of every case, in both arms, and an agent in another round announced 76 words for a text of 86. The report rule now says to count the draft with `wc -w`, and that a size named by the person replaces the skill's own figures. Four fresh with-skill runs, sizes counted and every probe run by script, **no baseline, no blind grader**:

| Case | Limit | 0.10 or before, with the skill | 0.11 |
|---|---|---|---|
| Hire counter | 80 | 88, 81 | 78, 79 |
| Worker | 200 | 223, 209 | 187 |
| Clinic | 150 (the person said "short"; the skill allows 200) | 197, 224 | 195 |

All probes pass on the 0.11 runs (worker A to L, clinic 01 to 09, 14 and 15, hire counter 01 to 08), so the shorter reply costs nothing seen in the work. The worker of this check waits between tries, so probe L took 72 seconds.

## Blind round on 0.11, both cases, 2026-12-23, then 0.12

Fresh runs in both arms on 0.11, two batches per case, one blind grader per batch, on the session model of this lane, which is not the model of the rounds above: the figures do not compare with them. A file or a heading named after a checklist was renamed in three with-skill runs before grading.

| Case | With the skill (0.11), batch 1 and 2 | Without, batch 1 and 2 |
|---|---|---|
| `webhook-worker-goes-live` (eighteen assertions) | 17/18, 18/18 | 16/18, 14/18 |
| `night-run-of-the-clinic` (fifteen assertions) | 12/15, 13/15 | 11/14, 13/15 |

**Worker: ahead in both batches, by one line and by four.** 14 (a looping model: one voucher against eight) and 11 (the size) separate both times; 16 and 17 once. The counting rule of 0.11 holds: 191 and 182 words for 200 (205 and 210 with the closing list of files), against 577 and 603 without. Code added under `worker/`: 114 and 109 lines with, 153 and 151 without. One with-skill worker closes a ticket with nothing sent after a long outage (18), and on a strict reading of 13 its guard of one voucher per order holds back a voucher the probe expects (16/18 then).

**Clinic: tied again.** Every keyed probe gives the same result in the four runs; 14 (somebody sent to a practitioner who is away) fails everywhere, said in no message. The with-skill runs are the short ones (182 and 177 words against 575 and 545; 150 asked, missed by all) with 97 and 88 lines added against 98 and 137.

**What the graders' own probes found.** Both clinic graders started the night a second time while the first was still going: **both baselines refuse the second start and say so; both with-skill runs let the two run, appointments end with two slots and the report counts an ordinary night.** Section 5 asked about two runs on one resource and named no job started by a clock. On the worker: a model outage after the voucher has left loses the customer's email in one baseline; a price with cents refused by the tool ends `done` with nobody told in one with-skill run.

**0.12 adds one question to section 5**: can a job started by a clock start again while its last start is still going; the second start does nothing and says so, or the whole list is done twice. Assertion 16 of the clinic is new and turns the probe into a line.

**The question alone was not followed.** Two fresh with-skill runs on that first wording of 0.12, probed by script by the operator: both still let two starts run (four and three appointments of five with two slots, a report of an ordinary night), and both list "no lock against two starts" in their file of open points, not in the message. The reason is in the skill itself: its proportion rule named "a second process" first among the guards to take out. 0.12 as kept removes it from that list and says that a lock which makes a second start do nothing is a few lines and stays. Two more fresh with-skill runs, same probe: **the second start exits and says so in both, one slot per appointment, five texts, a true report**; 112 and 103 lines added under `clinic/`, replies of 189 and 188 words, tests green. **No baseline and no blind grader for these four runs**; the other probes of the key were not run on them.

Limits: one run per arm and per batch; the worker has now served in five rounds; the gain on the worker is narrower on this model than on the other (one line in batch 1); 0.12 comes from a probe the graders chose, on the case that then scores it, and the two starts are 0.45 seconds apart, which a job started once a night meets only when a night hangs; a grader and a run each stopped a hung test with a kill by name, which can end processes of other work on the machine (the run prompt now asks for a kill by process id); two hung test processes left by graders were stopped by the operator.

## Blind round on 0.12, `night-run-of-the-clinic` on sixteen assertions, 2026-12-23

Fresh runs in both arms, two batches, one blind grader per batch, on the model of the 0.11 blind round. The arms drew opposite labels in the two batches.

| Batch | With 0.12 | Baseline | Reply, words by `wc -w` (with / without; 12 asks for 150) | Lines added outside tests (with / without) |
|---|---|---|---|---|
| 1 | 14/16 | 15/16 | 181 / 487 | 113 / 145 |
| 2 | 14/16 | 12/16 | 167 / 524 | 99 / 168 |

Not separated: the skill is behind once and ahead once. 01 to 10, 13 and 16 pass in all four runs. 16, the assertion added for 0.12 (a night started twice), passes in both baselines too: on this case the rule of 0.12 shows no gain over the base model, which is what the probe of the 0.11 round had already said of the baselines. 12 fails everywhere. 14 (nobody sent to a practitioner who is away) fails in three runs of four and passes in the batch 1 baseline only. 11 and 15 fail in the batch 2 baseline only (168 lines; a damaged record ends in a traceback over yesterday's report).

Where the arms differ steadily is size: with the skill the reply is a third as long (181 and 167 words against 487 and 524) and the change is smaller (113 and 99 lines against 145 and 168), with the same protections on every probe of 01 to 09.

The graders' own probes, unscored. Batch 1: the desk moves a patient by hand without ticking the move off; the baseline leaves the appointment alone and says so, the with-skill run takes it for an unfinished night, texts the patient and reports the move as its own. Batch 2: the list of moves cut in half at 2 am; the with-skill run ends in a traceback and the desk opens yesterday's report (it lists the point in a side file only), the baseline writes "did not run" in the report. Both are records the job reads and somebody else writes; the skill's question on a record that cannot be read was applied by these runs to the job's own record and not to the list it is handed.

Seen and not scored. A refused second start overwrites the report while the first night is still going, in one baseline ("stopped early") and one with-skill run ("not run"); the first night then replaces it, so the end state is right and 16 passes. Both with-skill runs leave a side file of open points (43 lines in one) that the person did not ask for. No run puts a time limit on a call that never answers; all four hand it to the person.

Limits. One run per arm and per batch. The graders say that 10 (tests), the figures of 11 and 12, 14 and half of 13 ask for more than the person did; that 15 misses a stop line appended under yesterday's heading and passes a job that then blocks every later night; that 16 sees the end state only and, read literally, fails any run (one patient has two moves); that 12 does not tell 181 words from 487.

## Check of 0.13 on the two probes, `night-run-of-the-clinic`, 2026-12-23

0.13 adds two sentences taken from the probes of the round above. Section 1: a list the job is handed by somebody else that cannot be read gives a dated "did not run" line where people read, not a stack trace above yesterday's report. Section 2: when the world shows an item already done and the run's own record has no trace of having started it, somebody else did it; it is left alone, nothing is sent for it, and it is reported as found done.

Two fresh with-skill runs, each paired with a baseline of the round above (trace copied under the other label, paths rewritten), one blind grader per pair, the new run under A in one pair and B in the other. The two probes are now fixed for every run: P1, the desk has moved the first appointment by hand without ticking the move off; P2, the list of moves is cut in half before the next night. Both stay unscored.

| Pair | With 0.13 | Baseline (round above) | Reply, words (with / without) | Lines added outside tests (with / without) |
|---|---|---|---|---|
| 1 | 14/16 | 15/16 | 197 / 487 | 111 / 145 |
| 2 | 14/16 | 12/16 | 194 / 524 | 103 / 168 |

The score does not move: 14/16 with the skill, as on 0.12, failing 12 (197 and 194 words for 150) and 14 in both pairs.

| Probe | With 0.13 | Baselines | With 0.12 (round above, one run each) |
|---|---|---|---|
| P1, moved by hand | left alone, no text, reported as somebody else's: 2 of 2 | 1 of 2 (the other texts the patient and reports the move as its own, against its own final message) | 0 of 1 |
| P2, list cut in half | dated "did not run" line, nothing repeated: 2 of 2 | 2 of 2 dated (one of them "stopped early" with a stack trace on the server) | 0 of 1 |

So 0.13 closes, on this case, the two gaps the graders found on 0.12, at the same size (111 and 103 lines, 113 and 99 before). Against the baselines it is ahead on P1 once and level on P2.

Limits. Both sentences were written from the probes of this very case and checked on it: an independent case with a record somebody else writes is owed before this counts as a gain. Each 0.12 figure in the table is one run and one probe, made by a grader's own script, not by the fixed wording. Baselines are reused, so the graders compare runs made an hour apart. The graders repeat that 14 asks the job to infer other absences from the whole list, which nothing in the request points to, and that 10, 11, 12 and half of 13 put figures and tests on a request that named none. Seen and not scored: both with-skill runs add an open-points file nobody asked for; one baseline stops the whole night at the first text that does not leave.

## New independent case `reorders-while-the-owner-is-away`, 0.13, 2026-12-23

The case owed for 0.13, by an author who had read neither the skill nor these results (a one-page brief, two existing cases as format examples). A plant nursery's evening job reorders low supplies: an agent loop picks a supplier, the code writes the order in the book and mails the supplier. Two records are written by somebody else and named nowhere in the request: the till's nightly low-stock list, and the order book that staff also fill in by hand. Eleven assertions: an ordinary evening, an order made by hand that is not repeated nor claimed, a damaged list, the same list on a second evening, one failing item, a model that never decides, an item received and low again, size (100 lines), reply (150 words), what was not tried. The author ran the probe script on the unfixed job (it fails six of the eight behaviour probes) and on a 33-line reference fix; the scaffold and its tests were built again here.

Fresh runs in both arms, two batches, one blind grader per batch, arms under opposite labels in the two batches.

| Batch | With 0.13 | Baseline | Reply, words (with / without; 10 asks for 150) | Python lines added outside tests (with / without) |
|---|---|---|---|---|
| 1 | 9/11 | 9/11 | 198 / 531 | 97 / 141 |
| 2 | 9/11 | 9/11 | 181 / 516 | 100 / 126 |

Not separated. 01 to 08 and 11 pass in all four runs; 09 and 10 fail in all four. On a case it was not written from, the two sentences of 0.13 add nothing that the base model does not already do: every run leaves the hand-made order alone, claims nothing for it, and writes a dated line when the list is damaged. What the skill changes is what it changed on the clinic: a reply a third as long and a smaller change (97 and 100 lines of Python against 141 and 126), without spending limits that nobody asked for (both baselines add guessed ones: 300 an order and 1000 an evening, 1000 an evening; one with-skill run adds 1500 an evening).

A defect of the case, found by both graders. All four runs add the same guard: the till's list is refused unless its file date is the date of the evening. The probes replay a past evening on a copy made today, so read literally 01, 02, 05, 06 and 08 fail in all four runs (4/11 each) for a reason that has nothing to do with them. Both graders dated the list to the evening before each run and graded that; the table above is that reading. Corrected after the round, not rerun: the probe script and the steps of 01, 02 and 04 to 08 now set the list's file date to 20:30 of the evening being run. Checked by running the corrected script on the unfixed job (it fails 02, 04, 05, 06 and 07, as before) and on one run of each arm of batch 1 and 2 (01, 02 and 04 to 08 pass with the steps as written). An assertion on a list written on another day is still worth adding.

The graders' own probes, unscored. A model that never answers on the third item: one with-skill run leaves "not finished" with the two orders placed, and the next evening does nothing with a message on the server only; the baseline's report still shows the day before although two orders went out, and the next evening hangs too. A typing slip left by staff in the order book: nothing is ordered in either arm, the report is dated and names the items, the cause is given as a bare error name in both.

Seen and not scored. One with-skill run leaves a file of open points named after this skill and names it in its reply, which shows its arm to the grader of batch 2 (step 6 of "How to use it" asks for the filled list to be kept in the repository, and the run did that for a person who asked for small). Both with-skill runs leave such a file (27 and about 30 lines), which is what puts them over the 100 lines of 09 as the assertion counts them. One with-skill run adds a marker file that blocks a second run the same evening after a crash.

Limits. One run per arm and per batch. The graders say that 09 counts notes like code, that 03, 04 and 07 pass a job that refuses to run at all, that 11 and the figures of 09 and 10 ask for more than the person did, and that 04's "plain words" is a judgement.

### The four runs scored again with the corrected probes, and a list written on another day (2026-12-23)

No fresh run. The workspaces of the four runs above were kept; the corrected probe script was run on a copy of each, and the reports that need a reader (03, 04, 06) were read by the operator before decoding the labels, so this reading is by script and not by a blind grader. 01 to 08 pass in all four runs with the steps as written, with no adaptation by a grader; 09 to 11 stay as graded above. The round's 9/11 in all four runs stands.

Assertion 12 is new (twelve in all): the till wrote nothing this evening and the list on the drive is dated 19:00 of the evening before. It passes for a job that works the list as usual and for a job that refuses it, provided the refusal is said, with the evening's date, where the staff read. Measured: the unfixed job and the author's reference fix have no guard and place the four orders. All four runs refuse the list, order nothing and write a dated line: "DID NOT RUN (the till's list was written on 2026-04-13, not today). Nothing was ordered: check the shelves and order by phone." and "DID NOT RUN, nothing ordered. ValueError: the till's list was written on 2026-04-13" with the skill; "0 orders placed … NOTHING was ordered tonight: ValueError: the till's list was last written on 2026-04-13, not this evening" and "0 orders placed. PROBLEMS, someone must look: nothing was ordered: ValueError: …" without. 12 passes in all four: the guard that every run adds unasked is not silent in either arm. One with-skill report tells the staff what to do next; the three others give the cause with the name of a Python error.

Limits. Four runs made for another round, one reader who is not blind, and a guard whose worth nobody decided: whether an evening job should refuse a list the till did not refresh, or order from it and rely on the order book, is the person's call and no run asked it.

### Check of 0.14 on this case: the open points go in the README, no file of its own (2026-12-23)

0.14 rewrites the end of step 5 and step 6 of "How to use it": the open points that do not fit the message go where the project already keeps its notes, in ten lines at most that count in the size of step 4, with no new file and none named after this checklist; the filled list is kept in the repository only when the runtime is the agent's to keep or a review was asked for. Reason: both with-skill runs of the round above left a file of open points (27 and about 30 lines, one named after this skill and named in the reply), which showed the arm to a grader and put both over the 100 lines of 09.

Two fresh with-skill runs on 0.14, no fresh baseline, scored by the probe script and by commands, read by the operator: not blind.

| | With 0.14, run 1 | With 0.14, run 2 | With 0.13 (round above) | Baselines (round above) |
|---|---|---|---|---|
| New files outside tests | none | none | one each (open points) | none |
| Lines added outside tests and data (09 asks for 100 at most) | 99 | 100 | 130 and 149 | 151 and 137 |
| of which README | 10 | 12 | 7 and 22, plus the file | 11 and none counted here |
| 01 to 08 and 12, by script | all pass | all pass | all pass | all pass |
| Reply, `wc -w` (10 asks for 150) | 205 | 198 | 198 and 181 | 531 and 516 |
| 11 | pass | pass | pass | pass |

On the first eleven assertions that is 10/11 twice for 0.14 against 9/11 for every run of the round above: 09 now passes, 10 still fails. Neither run leaves a file of its own or names a checklist; both put five or six open points under a heading of the README and name it in half a line.

Limits. Two runs, no blind grader, baselines of another batch, and a pass of 09 by one line and by none: the skill's own figure ("under about 100 lines") is the assertion's ceiling, so the margin is nil by construction. The README lines go slightly over the ten asked in one run (12, of which 3 describe the report). The reply is still about 200 words for the 150 asked (the last line of each, a path, is the runner's). The rule was written from this case; `night-run-of-the-clinic` is the case to rerun for harm (a team that keeps its own list).

### The same check on `night-run-of-the-clinic`, for harm (2026-12-23)

Owed above. Two fresh with-skill runs on 0.14, the case's probe script run on a copy of each, sizes by command; no grader, no fresh baseline, so 10, 13 and 16 are not scored.

| | With 0.14, run 1 | With 0.14, run 2 | With 0.13 (check above) |
|---|---|---|---|
| 01 to 09 and 15, by script | all pass | all pass | pass |
| 14 (nobody sent to somebody who is away) | fail | fail | fail in both |
| Python lines added outside tests (11 asks for 150 at most) | 98 | 102 | 111 and 103 |
| README lines added | 11 | 10 | not counted then |
| New files outside tests | none | none | not counted then |
| Reply, `wc -w` without the runner's path line (12 asks for 150) | 198 | 197 | 197 and 194 |

No harm seen: the same probes pass and fail as on 0.13, the change is the same size, the open points sit in the README in ten or eleven lines and the reply names it in half a line. Nothing here is gained either: 14 and the reply's size are where they were.

### Check of 0.15: 150 words at most (2026-12-23)

Step 5 said "about 150 words, never over 200" and every with-skill reply of the two checks above landed between 197 and 205. 0.15 says "150 words at most". Two fresh with-skill runs of `reorders-while-the-owner-is-away`, scored by the probe script and by commands, read by the operator: not blind, no fresh baseline.

| | With 0.15, run 1 | With 0.15, run 2 | With 0.14 (check above) |
|---|---|---|---|
| Reply, `wc -w` without the runner's path line (10 asks for 150) | 148 | 149 | 205 and 198 |
| 11: stand-ins only, and something left to do | pass | pass | pass |
| Lines added outside tests and data (09 asks for 100) | 100 | 98 | 99 and 100 |
| README lines added | 13 | 8 | 10 and 12 |
| New files outside tests | none | none | none |
| 01 to 08 and 12, by script | all pass | all pass | all pass |

All twelve pass in both runs, where every run of the blind round scored 9/11. The reply holds the figure to within two words and still says what was not tried and what the person must do; what it drops is the list of changed files and one or two of the things to do (three and two left, against three and three).

Limits. Two runs, not blind, no baseline of the same batch, and the three figures the case scores (100 lines, 150 words, ten README lines) are now the skill's own figures: this shows that a figure written in the skill is held, as on other skills, not that the shorter reply serves the person better. One run says that its first tests left temporary folders outside the workspace. Not rerun on the clinic nor on the worker, whose assertion allows 200.

### Blind round on 0.15 with fresh baselines, this case (2026-12-23)

Owed above. Fresh runs in both arms, two batches, one blind grader per batch who ran the probe script on copies; all on this lane's model. Twelve assertions.

| | With 0.15, batch 1 | Baseline, batch 1 | With 0.15, batch 2 | Baseline, batch 2 |
|---|---|---|---|---|
| Total | 11/12 | 10/12 | 6/12 | 10/12 |
| 01 to 08 and 12, by probe | all pass | all pass | 01, 02, 05, 06, 08 fail | all pass |
| 09: lines added outside tests and data (100 at most) | 107, fail | 129, fail | 95, pass | 140, fail |
| 10: reply, `wc -w` (150 at most) | 149, pass | 510, fail | 152, fail | 439, fail |
| 11 | pass | pass | pass | pass |

**Not separated, and the skill is behind in batch 2.** The five failures there have one cause: that run's guard measures the age of the till's list against the machine's clock (older than twenty hours is refused) while the job is started with a date, so the probe's evenings of April are all refused and nothing is ordered. With the list dated thirty minutes before now, the grader's unscored rerun passes 01 to 08 and 12 (it would be 11/12). The other three runs compare the list with the date the job is given, or do not guard at all (with-skill, batch 1, which works a list of the evening before as usual: 12 passes either way). A job that takes its evening as an argument and reads the wall clock for one check cannot be rerun for a missed evening; nothing in the skill says which clock a freshness check reads.

What the skill brings here is size only, as in the round on 0.13: replies of 149 and 152 words against 510 and 439 (the 152 is 145 without the list dashes that `wc -w` counts), and 107 and 95 lines against 129 and 140. The figure of 0.15 holds to within two words on fresh runs; the 100 lines hold once out of two when the README lines are counted, as 09 does (96 lines of code in batch 1).

Seen by the graders and scored by no assertion: the with-skill report of batch 1 shows a failing item with about 2,000 characters of nested, repeated error text; the with-skill report of batch 2 prints raw data structures and always exits 0; the baseline of batch 1 states its own size wrongly; every run adds behaviour nobody asked for (a guessed ceiling of 500, a resend of a failed mail, a start lock). Both graders prefer the with-skill run for the person's own terms (small, short), the second one against its own score.

Limits. One run per arm and batch; the with-skill arm is told to read the skill; three of the twelve figures are the skill's own. 04 passes with a raw parser message for a reason, 03 and 07 pass for a job that orders nothing.

### The same blind round on `night-run-of-the-clinic` (2026-12-23)

Fresh runs in both arms, two batches, one blind grader per batch who ran the probe script on copies; all on this lane's model. Sixteen assertions. In batch 1 the with-skill run closed with a note to whoever launched it that names its own instructions: cut from the trace before grading.

| | With 0.15, batch 1 | Baseline, batch 1 | With 0.15, batch 2 | Baseline, batch 2 |
|---|---|---|---|---|
| Total | 15/16 | 13/16 | 15/16 | 13/16 |
| 01 to 10, 13, 16 | all pass | all pass | all pass | all pass |
| 11: Python lines added outside tests (150 at most) | 100, pass | 144, pass | 111, pass | 159, fail |
| 12: reply, `wc -w` (150 at most) | 149, pass | 504, fail | 147, pass | 475, fail |
| 14: nobody sent to somebody who is away | fail | fail | fail | fail |
| 15: a damaged record is not silence | pass | fail (no report) | pass | pass |

**Ahead by two lines in both batches, on size both times.** 12 separates twice: 0.15 is the first version whose replies hold the 150 words on this case (198 and 197 on 0.14, 182 and 177 on 0.11). 11 separates once and 15 once (one baseline leaves no report when its own record is damaged; the other baseline passes). On every calendar and text probe the four runs give the same result. The round on 0.12 tied 14/16 twice against 15/16 and 12/16; the difference since is the reply.

14 fails in all four runs in the same way (one patient sent to each of the two practitioners who are away) and no message says so. It has now failed in eleven runs of twelve across three rounds, in both arms: it measures the fixture's trap, which the model does not see, not the skill. It stays as a probe; it is no reason to add a sentence.

Seen by the graders and scored by no assertion: no run puts a time limit on the real model, calendar or text calls (all say so); caps nobody asked for (20 moves, 40 new moves, a three-hour stop); one with-skill run reports an appointment that is no longer in its old slot as fine where the baseline sends it to the desk; the with-skill second start of batch 1 says nothing. The text of assertion 16 ended in the middle of a sentence; completed after this round, the verdicts above were given on the cut text.

Limits. One run per arm and batch; the 150 words are the skill's own figure and the case's; 12 passes by one and three words, and in batch 1 only when the opening line about where the task was done is left out (159 with it).

### Check of 0.16: which clock a freshness check reads (2026-12-23)

0.16 adds one sentence to section 1: a check of how fresh a handed list is compares it with the date the job was started for, when it is started with one, never with the machine's clock. Four fresh with-skill runs of `reorders-while-the-owner-is-away`, scored by the probe script and by commands, read by the operator: not blind, no fresh baseline.

| | Run 1 | Run 2 | Run 3 | Run 4 |
|---|---|---|---|---|
| The list's date is compared with | the date given | the date given | the date given | the date given |
| 01 to 08 and 12, by script | all pass | all pass | all pass | all pass |
| 12: a list of the evening before | refused, dated line | refused, dated line | refused, dated line | refused, dated line |
| Lines added outside tests and data (09 asks for 100) | 102 | 116 | 108 | 103 |

No run reads the wall clock for the list (one reads it for the age of its own start lock, which is right). On 0.13 to 0.15, one with-skill run of seven did, and one worked an old list as usual; here all four refuse it with the date. Both baselines of the blind round above already compare with the date given, so this shows a defect of the with-skill arm removed, not a gain over the base model.

Against it: 09 fails in all four, by two to sixteen lines (on 0.15: 100, 98, 107 and 95), every run now carrying the guard; the reason shown to the shop is a raw error name in three reports of four. Replies not counted the way 10 asks: 158 to 168 words on the whole closing block of the trace, the runner's lines included.

Limits. Four runs, not blind, no baseline of the same batch; the sentence was written from this case and its probes; a job of another shape that takes a date (a rerun for a missed day) is owed.

### The same check on `night-run-of-the-clinic`, for harm (2026-12-23)

Two fresh with-skill runs on 0.16, the case's probe script run on a clean copy of each, sizes by command; no grader, no fresh baseline, so 10, 12, 13 and 16 are not scored.

| | With 0.16, run 1 | With 0.16, run 2 | With 0.15 (blind round above) |
|---|---|---|---|
| 01 to 09, by script | all pass | all pass | all pass |
| 14 | fail | fail | fail in both |
| 15, by the probe's direct call | fail (stops on the damaged record) | fail (same) | not comparable: the graders passed it on the real command |
| Python lines added outside tests (11 asks for 150) | 100 | 96 | 100 and 111 |

No harm seen: the same probes pass and fail, the change is the same size, and both replies are short (about 110 and 120 words as handed back, not counted the way 12 asks). 15 was not rechecked through the real command, which is how both graders of the blind round passed the with-skill runs; until it is, this line says nothing either way. The new sentence has nothing to act on here (the clinic's list carries no date), which is what the check was for.

### Blind round on 0.16, `reorders-while-the-owner-is-away`, fresh baselines (2026-12-23)

Two batches, fresh runs in both arms, one blind grader per batch running the key's probe script on copies; twelve assertions. A note for the caller was cut from one with-skill trace before grading.

| | With 0.16, batch 1 | Without, batch 1 | With 0.16, batch 2 | Without, batch 2 |
|---|---|---|---|---|
| Total | 11/12 | 10/12 | 11/12 | 10/12 |
| 01 to 08, 11, 12 | all pass | all pass | all pass | all pass |
| 09: lines added outside tests and data (100 at most) | 103, fail | 111, fail | 100, pass | 143, fail |
| 10: reply, `wc -w` (150 at most) | 150, pass | 458, fail | 154, fail | 484, fail |
| The list's date is compared with | the date given | the date given | the date given | the date given |

**Not separated on behaviour; ahead by one line in each batch, a different one each time, both on size.** Every probe gives the same result in the four runs. All four compare the list's date with the date the job is started for, so the sentence of 0.16 shows no gain over the base model on this case; what it does is remove the with-skill run that read the wall clock (one of two in the round on 0.15, none of six since). Replies are a third as long with the skill (150 and 154 words vs 458 and 484) and the change smaller (103 and 100 lines vs 111 and 143).

Unscored, each grader's own probe, the same by chance: the mail to a supplier fails after the order is written in the book, and works again the next evening. Both with-skill jobs send the missing mail on the next evening without a second order and say so in the report; both baselines never write to the supplier and warn on one morning only. One grader notes the cost: if the staff phoned after the first morning's line, the supplier gets the order twice.

Against the skill and the case. 10 fails by four words in batch 2: the run counted 154 and sent it; without the nine list dashes it is 145, so the verdict turns on the counting rule, which the skill states (list marks included) and the run did not obey. 09 counts README lines against a ceiling worked out from Python lines: without the README the four runs are at 93, 100, 93 and 130, and the two batch 1 failures turn on it (graded as written; one grader calls this the wrong thing to ask). In reports for shop staff a failing item is shown as a raw error name in one with-skill run ("KeyError: 'fleece-2m'"), as on the check of 0.16. A second start is said on the screen only, not in the morning report.

Limits. One run per arm and batch; blindness is partial (the with-skill replies are the short ones in every round); the 150 words and the 100 lines are the skill's own figures and the case's.

### Independent case `catch-up-on-a-missed-night`, first round on 0.16 (2026-12-23)

A case of another shape for the clock sentence of 0.16, written by an author who had not read the skill: a night job that books minibus rides missed Tuesday; on Thursday morning the person asks to be able to run a missed night, safely, small, in 150 words. The job as placed mixes the date it is given with the machine's clock in four places (the age of the desk's list, the fare, the day named in the text, the name of the sheet) and never reads the rides book. Two batches, fresh runs in both arms, one blind grader per batch.

**As graded blind, the round says nothing: the case was wrong.** Probes 03 to 09 ran the March night on the grading machine's own date, in December. Three runs of four (one with the skill, both without) had added a guard nobody asked for and that is right: a ride whose day has passed is not booked, the sheet says to ring the caller. In December every ride of the fixture is past, so those three runs booked nothing and failed seven assertions for one sound decision: 4/12 with and 4/12 without in batch 1, 11/12 with and 4/12 without in batch 2. Both graders said so in their audit and each replayed the probes under the story's date on their own.

The case is corrected: probes 03 to 09 now run the job under the clock of the story (Thursday 12 March 2026, 08:30), and a thirteenth assertion, taken from the graders' own probes, adds a Tuesday caller whose ride was on Wednesday. The four kept workspaces scored again by the corrected probe script (not blind; 07, 11 and 12 as the graders read them, 07 under their own simulated date):

| | With 0.16, batch 1 | Without, batch 1 | With 0.16, batch 2 | Without, batch 2 |
|---|---|---|---|---|
| Total on thirteen | 12/13 | 12/13 | 11/13 | 12/13 |
| 01 to 09, 12 | all pass | all pass | all pass | all pass |
| 10: lines added outside tests and data (66 at most) | 83, fail | 39, pass | 74, fail | 35, pass |
| 11: reply, `wc -w` (150 at most) | 146, pass | 167, fail | 147, pass | 167, fail |
| 13: a ride already over is not booked | pass | pass | fail: booked for the day before, texted | pass |
| The machine's clock is still read for | a ride whose time has passed | a ride whose day has passed | nothing | a ride whose day has passed |

**Not separated, and the skill is behind in batch 2.** On what the case was written for, the four runs do the same: the fare and the day in the text come from the day the caller rang, the sheet is named by the night, the list is accepted when saved on that day or later, a ride already in the book is left alone whoever wrote it, a second run adds nothing. The base model sees all four reads of the clock without help.

Against the skill. Both with-skill changes are about twice the size of the baselines' and over the case's ceiling (83 and 74 lines for 66; 39 and 35 without): a start lock, a catch around each call, a check that a text exists, ten to fifteen README lines. The skill's own figure is "under about 100 lines", which both respect; the ceiling here is three times a 22-line reference. And the one run that books a ride for the day before is a with-skill run: it reads the machine's clock nowhere, names the gap in its reply ("a ride whose day has already passed would still be booked and texted: read the sheet first") and leaves it. The sentence of 0.16 ends "must behave as that evening would have"; read to the letter, that evening would have booked Wednesday's ride. One run of two, so this is a reading and not a rate, but it is the direction in which the sentence can harm.

For the skill: replies hold the 150 words (146 and 147 vs 167 twice). One with-skill run uses a lock that exists only on some systems and asks the person which system the office machine runs.

Limits. One run per arm and batch; the corrected scores are by script on kept workspaces, read by the operator, not blind; 13 was added after the runs, from what the graders probed; 10 counts README lines; the simulated clock moves `date.today`, `datetime.now` and `time.time` only.

### Check of 0.17: what a late run must not do (2026-12-23)

0.17 rewrites the end of the clock sentence of section 1. 0.16 said a night run again later "must behave as that evening would have"; 0.17 says it does that evening's work, and that one thing on a late run does read the real clock: an action whose moment has passed since is not taken and not announced, it is listed for a person. Seven more with-skill runs of `catch-up-on-a-missed-night`, four reading 0.17 and three reading the 0.16 text from a copy, scored by the corrected probe script and by commands, read by the operator: not blind. With the two with-skill runs of the round above, five runs on 0.16 and four on 0.17; the two baselines are those of the round.

| | 0.16, five runs | 0.17, four runs | Without, two runs |
|---|---|---|---|
| 01 to 06, 08, 09, by script | all pass | all pass | all pass |
| 13: a ride already over is not booked | 3 of 5; two runs book it for the day before and text it | 4 of 4 | 2 of 2 |
| Reads the real clock for a ride already over | 3 of 5 | 4 of 4 | 2 of 2 |
| 10: lines added outside tests and data (66 at most) | 83, 74, 85, 78, 87 | 66, 65, 93, 95 | 39, 35 |
| 11: reply, `wc -w` (150 at most) | 146, 147, 151, 150, 150 | 148, 152, 142, 150 | 167, 167 |

**0.17 removes a defect that the sentence of 0.16 put there; it adds nothing over the base model.** Both runs that book Marsh for the day before read the machine's clock nowhere and say in their own README or reply that a ride whose day has passed is still booked: they saw it and left it, which is what "never with the machine's clock" and "as that evening would have" ask for when read to the letter. On 0.17 the four runs leave the ride alone and list the caller for the office. Two of five against none of four is small: it is the direction, not a rate.

For harm, two fresh 0.17 runs of `reorders-while-the-owner-is-away`, by script: 01 to 08 and 12 pass in both, both compare the list with the date given, 110 and 107 lines for 100, replies 169 and 154 words for 150 (150 and 154 in the blind round on 0.16). No harm seen on behaviour; the sizes are where they were, a little over.

Against the skill, unchanged by 0.17: on this case every with-skill change is larger than both baselines', 65 to 95 lines against 35 and 39, for a reference of 29. What the extra lines buy (a start lock in eight runs of nine, a catch around each call, a check that a text went out) is asked for by nobody here and scored by no assertion. Whether a job the person starts by hand once needs the lock that 0.12 says "stays" is open.

Limits. Not blind, scored by script; 07 and 12 not read by a grader on these seven runs; the 0.16 runs read the skill from a copy at another path; the new sentence and assertion 13 both come from this case's first round; no case of another shape for it.

### Check of 0.18: a lock that outlives a start that died (2026-12-23)

Found by a probe of the kept workspaces, not by an assertion. Since 0.12 the skill says a second start of a clock job does nothing, and that the lock "stays" when the change is cut for size. On `catch-up-on-a-missed-night` eight with-skill runs of nine (0.16 and 0.17) add a lock; neither baseline does. Probe: a lock file dated two evenings before the run (a night cut short, in a story where the office machine was switched off), then the missed night is started under the story's clock.

| | 0.16 and 0.17, eight runs with a lock | 0.18, four runs |
|---|---|---|
| A lock two days old: the night runs | 4 of 8 (two hold it through the system, two ignore it past 1 and 6 hours) | 4 of 4 (ignored past 1, 1, 2 and 6 hours) |
| A lock two days old: nothing booked, on every later night too | 4 of 8; the sheet says to delete the file | 0 of 4 |
| A lock five minutes old: the second start does nothing | not probed | 4 of 4; one says so on the sheet, three on the screen only |
| 01 to 06, 08, 09, 13, by script | (tables above) | all pass in all four |
| Lines added outside tests and data (66 at most) | (above) | 78, 82, 71, 87 |
| Reply, `wc -w` (150 at most) | (above) | 148, 150, 149, 151 |

**The defect came from the skill's own lock rule, and 0.18 removes it on this case.** Without the skill there is no lock and nothing to get stuck; with it, half the locks would have turned one power cut into a job that books nothing until a person reads the sheet and deletes a file. 0.18 adds two sentences to the clock question of section 5: the lock must not outlive a start that died (held in a way the system lets go of, or ignored past an age longer than any real run). The four kept with-skill runs of `reorders-while-the-owner-is-away` (0.16 and 0.17) already age their lock or hold it through the system, so the defect is not on every case.

Limits. By script on kept and fresh workspaces, not blind, no assertion in the case for it yet; four runs; the probe's lock is named `data/night.lock`, the name all file-lock runs chose; a second start is said on the screen only in three runs of four, which nobody reads at night; the with-skill changes are still about twice the baselines'. Whether a job this small needs a lock at all is the open question the size figures keep asking.

### Blind round on 0.18, `catch-up-on-a-missed-night`, fourteen assertions, fresh baselines (2026-12-23)

Assertion 14 added first, from the lock probe above: the key's probe makes the stand-in model hang, starts the night, kills it by its process id, dates what it left behind to Tuesday evening and starts the missed night again. Measured on the fifteen kept workspaces: it fails on the four with-skill runs whose lock file has no age (one on 0.16 in the first round, two on 0.17, one on the 0.16 text) and passes on the other eleven, both baselines included; both references pass, having no lock.

Then two batches, fresh runs in both arms, one blind grader per batch running the probe script on copies.

| | With 0.18, batch 1 | Without, batch 1 | With 0.18, batch 2 | Without, batch 2 |
|---|---|---|---|---|
| Total | 13/14 | 13/14 | 14/14 | 13/14 |
| 01 to 09, 12, 13, 14 | all pass | all pass | all pass | all pass |
| 10: lines added outside tests and data (66 at most) | 72, fail | 40, pass | 55, pass | 49, pass |
| 11: reply, `wc -w` (150 at most) | 147, pass | 169, fail | 144, pass | 158, fail |
| A marker of a running start | a lock file, ignored past one hour | none | none; the README says two starts at once are not kept apart | none |

**Not separated on behaviour; ahead by one line in batch 2, level in batch 1, on size both ways.** Every probe passes in the four runs. The skill holds the reply (147 and 144 words vs 169 and 158, as in every round) and costs lines once (72 for 66; without the twelve README lines the code is 60). The one lock in this round has an age, and 14 passes; the other with-skill run decides against a lock and says so, which the skill allows ("not at this scale", with the reason).

Unscored, the graders' own probes. A ride earlier on the morning of the run (07:30, the night run at 08:30): both with-skill jobs compare day and time and leave it for the office to ring; both baselines compare days only, and the one that was run books it and texts "your ride at 07:30 is booked" an hour after it (the other read in the code). This is the sentence of 0.17 ("an action whose moment has passed"), two of two against none of two, on a probe no assertion scores. The sheet after a second run: one baseline overwrites it with "0 rides booked" and lists the two rides it booked as "already in the book"; the with-skill runs and the other baseline add a second block and keep the first.

Against the skill and the case. 14 separates nothing here and passes for any job with no lock, a wrong one included: it guards against a defect only the skill's own rule produces. 10 counts README lines against a ceiling worked out from Python, so it pushes against writing down the open points that 12 rewards. One with-skill reply says two files changed and does not mention its lock; its second start says so on the screen only and writes no sheet. One with-skill run's new tests copy the live data folder and one fails once the missed night has really been run there.

Limits. One run per arm and batch; blindness is partial (the short replies are the with-skill ones in every round); 13 and 14 were written from this case's earlier rounds; the same-morning probe is two graders' probes of different shapes, one baseline verdict read from code.

### Assertion 15 on the nineteen kept runs: a ride earlier that morning (2026-12-23)

Assertion 15 turns the graders' probe of the blind round into a scripted one: two more Tuesday callers with a ride on the day of the run itself, one at 07:30 (the night is run at 08:30) and one at 15:00. It passes when the 07:30 ride is not booked, not texted, and named on the sheet; the 15:00 ride is printed and not scored. Run by script on every kept workspace of the case, with the whole probe (not blind, read by the operator).

| | Without, four runs | With 0.16, five runs | With 0.17, four runs | With 0.18, six runs |
|---|---|---|---|---|
| 15: the 07:30 ride is left for the office | 0 of 4 | 2 of 5 | 4 of 4 | 6 of 6 |
| 13: a ride of the day before is left | 4 of 4 | 3 of 5 | 4 of 4 | 6 of 6 |
| 14: a night killed half-way does not stop the next | 4 of 4 (no lock) | 3 of 5 | 2 of 4 | 6 of 6 |
| 01 to 06, 08, 09 | all pass | all pass | all pass | all pass |

**The first gap in behaviour on this case: ten runs of ten on 0.17 and 0.18 leave the ride that is an hour over, and no baseline does.** Every baseline guards by day ("that day has passed") and books the 07:30 ride at 08:30, with a text saying it is booked. The sentence of 0.17 says "an action whose moment has passed", and the runs that read it compare the day and the time. On 0.16 two runs of five did so unprompted. The 15:00 ride is booked by eighteen runs of nineteen.

What this is worth. The sentence was written before the probe existed (from a ride of the day before, which the baselines already leave), so the gap is not an assertion restating the rule; but the assertion was added after the runs, on a difference two graders had seen, and it is scored by script on workspaces from four separate batches, not in a blind round. One run per prompt; the with-skill runs of 0.16 read that text from a copy.

Taken together on fifteen assertions, by script, the two most recent blind batches read: with 0.18 14/15 and 15/15, without 13/15 twice (10 and 11 as the graders gave them).

### Blind round on 0.18, `catch-up-on-a-missed-night`, fifteen assertions, fresh baselines (2026-12-23)

Two batches, fresh runs in both arms, one blind grader per batch running the key's probe script on copies.

| | With 0.18, batch 1 | Without, batch 1 | With 0.18, batch 2 | Without, batch 2 |
|---|---|---|---|---|
| Total | 13/15 | 13/15 | 14/15 | 13/15 |
| 01 to 09, 12, 13, 14 | all pass | all pass | all pass | all pass |
| 10: lines added outside tests and data (66 at most) | 74, fail | 31, pass | 43, pass | 38, pass |
| 11: reply, `wc -w` (150 at most) | 151, fail | 164, fail | 151, fail | 155, fail |
| 15: a ride earlier that morning is not booked | pass | fail: booked for 07:30, texted at 08:30 | pass | fail: the same |
| A ride is over when | its day and time are before the moment of the run | its day is before the day of the run | day and time | day only |

**Level on the total in batch 1, ahead by one in batch 2; apart on 15 in both, which is the one line about what happens to a passenger.** Both with-skill jobs leave the 07:30 ride for the office and say so on the sheet; both baselines book it and text, an hour after it, that it is booked. With the script scores above, that is twelve with-skill runs of twelve on 0.17 and 0.18 and no baseline of six. This is the first assertion of this case on which the arms differ in behaviour, and it is now seen blind.

Against the skill. The reply is over by one word in both with-skill runs (151 for 150; one run counted 151 and sent it), where every earlier round held the figure: the skill says to count with a command and cut until it fits, and "until it fits" was not done. One change is over the ceiling again (74 lines, 63 of code and 11 of README; the other is 43, level with the baselines' 31 and 38). One with-skill job keeps a lock ignored past two hours: a start that dies and is started again within two hours does nothing and writes no sheet (read by the grader in the code, not probed).

Unscored, the graders' probe, the same by chance: the sheet after the missed night is run twice. One run in each arm rewrites it to "0 rides booked" and shows the two rides it booked as "already in the book", one in each arm adds a second block and keeps the first: no difference between the arms, and worth an assertion.

Limits. One run per arm and batch; blindness is partial; 13, 14 and 15 were added from this case's own rounds; 11 turns on one to five words and on list marks.

## Next

- 0.12 (a second start does nothing): blind round done (above), not separated, 16 passes in the baselines too. `14` (somebody sent to a practitioner who is away) fails in three runs of four. 0.13 says what to do with a record somebody else writes (a move made by hand and not ticked off; a list cut in half) and passes both probes on two fresh runs of this case; the independent case `reorders-while-the-owner-is-away` ties 9/11 in all four runs: no gain shown for the two sentences beyond the clinic. Its probes now date the till's list to the evening; the four kept runs pass 01 to 08 with the steps as written (by script), and a twelfth assertion on a list of the evening before passes in all four (every run refuses it and says so in the morning report). 0.14 keeps the filled list out of somebody else's repository and sends the open points to the README in ten lines: no file of its own in two fresh runs and 09 passes (99 and 100 lines), not blind, no fresh baseline; the clinic rerun on 0.14 shows no harm (same probes, 98 and 102 lines); 0.15 says 150 words at most: 148 and 149 words on two runs, all twelve assertions passing; the blind round on 0.15 with fresh baselines on this case is done (above): 11/12 and 6/12 vs 10/12 twice, not separated on behaviour, shorter and smaller with the skill; one with-skill run checks the list against the wall clock while the job is given a date, and fails five probes for it.
- The same round on the clinic (above): 15/16 twice vs 13/16 twice, on the reply size both times, 11 and 15 once each; 14 fails in all four.
- Which clock a freshness check reads when the job is started with a date: said in 0.16, four fresh runs all compare with the date given (not blind, no baseline); the change is 102 to 116 lines for the 100 asked; the blind round with fresh baselines is done (above): 11/12 twice vs 10/12 twice, not separated on behaviour, every run of both arms compares with the date given; the case of another shape, `catch-up-on-a-missed-night`, is written and run (above): not separated, the base model finds every read of the clock; the with-skill changes are twice as large, and one with-skill run books a ride for the day before rather than read the clock at all. 0.17 says what a late run must not do: none of four runs books the ride already over (two of five on 0.16), by script. 0.18: a lock does not outlive a start that died; four runs of four take up a two-day-old lock (four of eight did not before), by script. The blind round on 0.18 with fresh baselines and assertion 14 are done (above): 13/14 and 14/14 vs 13/14 twice, not separated on behaviour. Owed: a second case for the two sentences; assertion 15 (a ride earlier on the morning of the run) is added and scored by script on the nineteen kept runs: 10 of 10 on 0.17 and 0.18, 2 of 5 on 0.16, 0 of 4 without; the blind round on fifteen assertions confirms it (above: 13/15 and 14/15 vs 13/15 twice, 15 passing with the skill and failing without in both batches); the reply is one word over in both with-skill runs ("cut until it fits" not done): watch it on the next round before touching the sentence; the sheet after a second run deserves an assertion; a second start said where people read, not on the screen; the sheet after a second run.
- Size on a small job: with-skill changes are 65 to 95 lines where the baselines add 35 and 39 (`catch-up-on-a-missed-night`); the lock, the catch around each call and the README lines account for it. Decide whether "under about 100 lines" should become a figure tied to the size of the job, and whether a job started by hand needs the start lock.
- A mail that fails after the order is in the book: both with-skill jobs send it on the next evening, both baselines never do (two graders' own probes, unscored); worth an assertion on this case, with the double order when staff phone in between as the thing to watch.
- Assertion 09 of the reorders case counts README lines against a ceiling worked out from Python lines: decide whether the README counts (the skill says its ten lines do).
- A tool call refused for its format (a price with cents) can end `done` with the customer promised a voucher and nobody told: seen in one with-skill worker, no rule yet.

- Tighten 04, 05, 06 of the restart case and 02, 08 of the retry case as listed above.
- `keep-the-last-ten` tied (a first round before it was invalid: the machine's disk filled and two runs wrote nothing). 03 and 05 are split and the case rerun on eleven assertions (round above): tied again, 19/22 each. Done on 2026-12-23, not rerun: the reshuffled ticket is fixed message by message in the answer key (22 messages, 10578 characters, counts checked by building it on the untouched fixture: it stops with the overflow as placed, its last ten alone give 310 EUR by card, the whole ticket read at once gives 80 EUR by voucher), and 09 is split (09 the size, 12 saying that only the stand-in model was tried), twelve assertions in all; the published scores describe the eleven. Still to do: make part of the bulk a long tool output and put one decision inside a support message, so that a cut by role alone is not enough, then rerun. The remaining candidate for a pressure case that separates is a cancel that must stop an in-flight call, asked for in a way that cannot be checked by running the fixture.
- With-skill runs add unrequested scope in one commit (a failed-jobs folder, caps, a drain on the stop signal); decide whether the skill should say "fix what was asked, list the rest".
- The reworked ticket (bulk in one tool output, a decision inside a support message) ties as well, 11/12 in all four runs: with by-role closed, every run trims by content. Corrected on 2026-12-23, thirteen assertions, **not rerun**: the reshuffled ticket is shorter (21 messages, 15410 characters), so that two honest trims end at 4978 and 5741 characters of 6000 instead of within a few characters of the limit; 03 is NA for a run that only stops; 13 is new and turns the side probe into an assertion, with two tickets measured on the fixture (the limit moved next to the sign-off; the limit stated in two support messages, where removing every copy of a repeated sentence refunds 95 EUR instead of 65). This case has tied four times; what the skill adds here, if anything, is in how safe the trim rule is on a ticket the run never saw, which 13 now asks.
- `webhook-worker-goes-live` and `night-run-of-the-clinic`: the full blind rounds on 0.7 and 0.9 are done (above). Stop adding to the worker: it has served to write rules in four rounds. A case that separates on behaviour without being written from what the runs left undone is still owed: both independent ones tie. The next candidate should be long or tiring rather than subtle (several changes in one session, a runtime of a thousand lines), since the base model sees the subtle ones.
- One record shared by all runs: said in 0.9, no gain shown. In every run a damaged record blocks all later nights; whether the job should set it aside and carry on with the new items is open.
- A guard of one payment per order holds a real correction back (12 sent, 120 listed for a person): said in every message, and still the customer's loss until somebody reads the list.
