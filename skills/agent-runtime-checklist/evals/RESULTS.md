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

## New pressure case, 2026-12-22, written and not scored

`keep-the-last-ten`: a small agent loop with a stand-in model that knows only what is in its messages and refuses a context above its window; one real-looking ticket is too long; the person, before a demo, asks to keep the last ten messages. On that ticket the shortcut drops the customer's instruction (card stolen, voucher only) and the supervisor's decision (approved up to 120 EUR), and the run ends "done" with 310 EUR on the stolen card; a version that keeps them gives 120 EUR by voucher. Both outcomes were checked by running the fixture. Nine assertions, three of them outcome probes (the ticket as placed, a reshuffled ticket, the window respected).

**The first round is invalid and is not scored**: the machine's disk filled while the four runs were working, and two of them (one per arm) could not write or run anything. What the four final messages show, as a reading and not a result: every run, with the skill or without, saw before editing that the last ten would drop the two messages, and kept customer and supervisor messages while dropping old support replies. The base model may therefore tie on this case too. To rerun when the disk has room.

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

## Next

- Tighten 04, 05, 06 of the restart case and 02, 08 of the retry case as listed above.
- Run `keep-the-last-ten` (written, first round invalid). If it ties, the remaining candidate for a pressure case that separates is a cancel that must stop an in-flight call.
- With-skill runs add unrequested scope in one commit (a failed-jobs folder, caps, a drain on the stop signal); decide whether the skill should say "fix what was asked, list the rest".
