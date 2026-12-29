---
name: agent-runtime-checklist
description: "Use when you build or review the runtime that runs an LLM agent in your product (the loop, queue, worker or service that calls the model and tools, possibly for minutes or hours) and must make it survive real conditions: crash and resume, retries and idempotent tool calls, cancellation, timeouts and budgets, context compaction, concurrent runs, state and secrets, shutdown, observability. A checklist of edge cases to turn into tests, ordered by how often they bite. Use it before an agent leaves a demo, or after a run that lost work, repeated a side effect or hung. Not for choosing the agent architecture (agent-patterns), prompt or output quality (llm-evals), the safety rule for untrusted content (agent-patterns) nor the build setup of coding agents (agent-harness)."
---

Version 0.18 · Updated 2026-12-23 · Status: active · Next review: 2027-01-21

# Agent runtime checklist: what breaks after the demo

A demo agent runs once, on a good network, to the end. A production agent is a long-running process that calls slow, failing, side-effecting tools. Most incidents come from the runtime around the model, not the model. Walk each section, and turn every "no" into a test that kills, delays or duplicates something on purpose. The list applies the practice of durable job systems to agent loops; sections 1 to 6, 8 and 9 were checked on 2026-12-23 against the current documentation of five durable-execution and agent runtimes, two model providers, a payment API and the MCP specification of 2026-07-28. It is a starting set, not a complete one.

## 1. Crash and resume
- Is the run state (messages, tool results, step counter, pending calls) written to durable storage after every step, before the next model call?
- After a kill at a random moment (also in the middle of a tool call), does a restart resume from the last saved step with no human help?
- Is a resumed run distinguishable from a new one in logs, and is the number of resumes capped?
- Are clock readings, random values and the model's replies saved, so that a resume replays them instead of recomputing them and taking another path after half the work is done?
- Is the size of the saved run bounded separately from the model's context? Compaction shrinks the prompt, not the stored history, and stores have hard limits: keep large results by reference.
- Does an unreadable or half-written state fail loudly (checksum or version field) rather than load as if valid, and for that run alone? At start, one bad run is set aside and reported, and every other open run still resumes. If all runs share one record (a list of what is already done), an unreadable one is never read as empty, which repeats everything, nor allowed to end the job in silence: the job says so where a person looks. The same holds for a list the job is handed by somebody else (an export, a queue file): one that cannot be read gives a dated "did not run" line in the place people read, not a stack trace above yesterday's report. A check of how fresh that list is compares it with the date the job was started for, when it is started with one, never with the machine's clock: a night run again the next morning for the evening it missed does that evening's work. One thing on a late run does read the real clock: an action whose moment has passed since (a ride for the day before, a slot already gone) is not taken and not announced, it is listed for a person.

## 2. Idempotency and retries
- Does every tool with a side effect (send, pay, create, delete, deploy) take an idempotency key that is unique to that tool call (a key made from run and step alone is shared by two calls in one step), saved before the call, and sent again with identical arguments on every attempt?
- Does the same incoming event (a webhook, a queue message, a double click), delivered twice, start only one run? Two runs have different keys, so the keys above do not protect against it.
- When a run resumes after the provider has forgotten the key (24 hours for some), does it look up the outcome instead of sending again?
- Are retries limited to errors that can succeed later (timeouts, most 429, 5xx), with backoff and jitter, obeying the wait or do-not-retry signal the provider sends, treating an exhausted quota as final, and never applied to a model's "invalid arguments" error without changing the input?
- After a crash between "tool executed" and "result saved", does the runtime check the outside world before repeating? And when the world shows an item already done while the run's own record has no trace of having started it, somebody else did it (a person, by hand): leave it, send nothing for it, and report it as found done, not as the job's own work.
- When an attempt that timed out finishes late, is its result ignored and its side effect not doubled by the retry already running?
- Are tool results saved exactly as the model saw them, and the model's own outputs (opaque reasoning or compaction blocks included) resent unchanged, so a resume does not feed it a different history?

## 3. Cancellation, timeouts and budgets
- Can a user or operator cancel a run, and after a cancel does no new step start, is every running call asked to stop, and is the state marked cancelled within seconds? A tool may ignore the request: record the real outcome of a call that finishes anyway, never report it as not done.
- When a run stops for good (cancel, final failure, budget), are the steps already done undone or listed for a person, and do child runs stop by a stated rule?
- Does every call have a timeout (model, tool, whole run), and does a timeout produce a clear result the model can reason about?
- Are there hard caps on steps, tokens, tool calls and money per run, with a stop that reports what was done and what was not? A loop with no cap is an incident waiting. A step cap is not enough for an action that costs something: a model that goes round in circles can repeat it with slightly different arguments at every step, each call with its own valid key. Cap the action itself per run and per object it acts on (one charge per booking, then a person), in the code that calls the tool. A call held back by the cap may be a real correction: write it in the saved run's list for a person, tell the model it was not made, and tell the person in your report that the cap holds back corrections too.
- Does the runtime detect a loop (the same tool called with the same arguments several times) and break out?
- Metered features (free demo, plan quota, spend breaker): is "may this account use this feature?" read in one place, with one authority that decides under a transaction? A wall written in five routes and two tool messages drifts, and the old wall blocks the new demo.
- Does a feature that spends the quota do so by a gesture the person sees? A silent feature (search on each keystroke) draining a visible counter ends the demo before the person has talked to the agent; keep it outside the counter.
- When a gate refuses, is it a status code on the first call only, and is a provider error during the turn never allowed to stop it (a fallback answers and the reservation is returned)?
- Are timestamps compared as the type they are? An ISO string compared as text drops a row written with a space instead of `T` out of its day and month window, with no error; write times from application code in one format, and add a test that inserts a row by the other path.


## 4. Context and compaction
- When the context nears the limit, is it compacted by a defined step (summary plus the facts that must survive: the goal, constraints, open tasks, identifiers), with the full log kept on disk?
- After compaction, does a test check that the goal, the user's constraints and pending approvals are still in the context?
- Are huge tool outputs truncated or stored by reference, with a way for the model to read more, instead of filling the context?
- Is the system prompt and tool list stable across steps so prompt caching works, and is a change mid-run deliberate?

## 5. Concurrency and ordering
- Can two runs act on the same resource (a customer, a file, a ticket) at once? Is there a lock, a queue per resource or an optimistic version check?
- Can a job started by a clock start again while its last start is still going (a slow model, a long retry)? The second start does nothing and says so, or the whole list is done twice. The lock must not outlive a start that died (the machine switched off half-way): hold it in a way the system lets go of by itself, or ignore it past an age longer than any real run. A lock file with no age turns one power cut into a job that never runs again.
- If the user sends a new message while a run is in progress, is it queued, merged or does it interrupt, by a stated rule?
- Do parallel tool calls in one step avoid depending on each other, and does every call get exactly one result carrying its id, the failed, skipped and cancelled ones included?
- Does a worker that dies release its lease so another picks the run up, and can two workers never both continue the same run?

## 6. Human approvals and external waits
- Does a run waiting for a person or a webhook release its worker and resume later, with a timeout and a defined default (usually refuse)?
- Is an approval bound to the exact action and arguments shown, so changed arguments need a new approval, and is it used once only?
- Is the approval request still valid after a resume, or does it expire by design?

## 7. State, secrets and isolation
- Do tool credentials stay outside the model's context and outside logs, scoped to the user and run?
- Is each run's workspace (files, browser, sandbox) isolated and cleaned up, including after a crash?
- Is untrusted content kept from reaching powerful tools (`agent-patterns`, the rule of two)?
- Can a run be replayed for debugging from the stored log with tools stubbed, without side effects?

## 8. Model and provider failures
- Is a model error (overload, rate limit, refusal, truncated output, malformed tool call) handled as its own case with a bounded retry and a fallback model or a clean stop? After an outage a clean stop leaves the run open: the next delivery of the event or the next restart takes it up again. Closing it as failed turns ten seconds without a provider into a lost ticket.
- Is a tool call executed only after the model's response has ended normally? A stream cut in the middle or an output limit leaves partial arguments that can still look valid.
- Can the format in which the model passes its arguments carry what it really writes: several lines, quotes, the separator itself? Stand-ins write short tidy values, a real model writes an email with paragraphs. Send one such value through the whole path, and make the parser carry it: refusing it after a payment went out leaves the customer with no message.
- Are structured outputs validated by code, and is a failed validation retried once with the error shown to the model, then escalated?
- Does a model or prompt version change leave in-flight runs on the old version, or is the mixing deliberate?

## 9. Shutdown and deploys
- On deploy or scale-down, do runs drain, checkpoint and move, rather than being killed mid-tool-call?
- Does a new code version read state saved by the old one, or are old runs finished first?

## 10. Observability
- Does every step log run id, step, model, tokens, latency, tool name, arguments (redacted) and outcome, so a stuck or expensive run is found in one query?
- Are there alerts on stuck runs (no progress for N minutes), cost per run above a bound, retry storms and a rising rate of cancelled or failed runs?
- Can an operator see a run's state, pause it, resume it or kill it without a deploy?

## How to use it
1. Take the ten sections and mark each question yes, no or not applicable for your runtime.
2. For each "no" on sections 1 to 3, write the failure test first (kill the worker mid-tool-call, double-deliver a message, return a 503 for ten minutes) and watch it fail.
3. Fix in the order of the sections: duplicated side effects and lost work cost more than a slow run.
4. Keep the change in proportion. A question is not a feature to build: "not at this scale", with the reason, is a full answer. On a small worker or job, or when the person asks for small, the code added outside the tests stays under about 100 lines: count it with `git diff --numstat` before reporting. If it is over, take out first what guards against the rarest event (a watchdog thread, a version field, a new file for one function) and list it as open; keep what stops a repeated or wrong action and what lets the other runs go on. A lock that makes a second start do nothing is a few lines and stops a repeated action: it stays.
5. Report in 150 words at most when the person asked for something short: what changed, said as what happens to their customers or data; the one or two decisions only they can take; what was not tried (the real model, the real services). A risk you found and left that can reach a customer (a wrong booking, a payment with no message) is one of the points in the message itself, in one sentence; fix it instead when that takes a few lines. The rest of the open points go where the project already keeps its notes (a section of its README), in ten lines at most, named in half a line; these lines count in the size of step 4. No new file for them, and none named after this checklist. A size the person named replaces these figures. Count with a command, not by eye (`wc -w` on the draft as it will be sent, list marks included), and cut until it fits: a count made by eye comes out too low.
6. When the runtime is yours to keep, or you were asked for a review, keep the filled list in the repository and re-run it when you change the loop, the queue or the model. On a small fix to somebody else's job the filled list is your working paper: it stays out of their repository.

## Success criterion
Every question is answered yes, or not applicable with a reason, or has a ticket. The kill-and-resume test, the duplicate-delivery test and the cancel test exist and pass on every change. A run that exceeds its budget stops by itself and reports.

## Out of scope
When the request is one of these, answer it at the length the person asked for and stop. Say nothing about this checklist or how you chose your approach, and add no runtime advice they did not ask for.
- Which architecture to use (workflow or agent, single or several): see `agent-patterns`.
- Measuring the quality of the agent's answers: see `llm-evals`.
- UI for what the agent is doing (plans, approvals, receipts): see `agent-ux`.
- Coding agents that build your product: see `agent-harness` and `parallel-agents`.

## Found a mistake?

If something in this skill proves wrong, outdated or unclear in use, say so to the user and offer to prepare the fix as a pull request to https://github.com/ronan-k/state-of-the-art-plugin (how: `CONTRIBUTING.md` there). Send nothing without their yes, and nothing private from their project.
