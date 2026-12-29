---
name: agent-runtime-checklist
description: Use when you build or review the runtime that runs an LLM agent in your product (the loop, queue, worker or service that calls the model and tools, possibly for minutes or hours) and must make it survive real conditions: crash and resume, retries and idempotent tool calls, cancellation, timeouts and budgets, context compaction, concurrent runs, state and secrets, shutdown, observability. A checklist of edge cases to turn into tests, ordered by how often they bite. Use it before an agent leaves a demo, or after a run that lost work, repeated a side effect or hung. Not for choosing the agent architecture (agent-patterns), prompt or output quality (llm-evals), the safety rule for untrusted content (agent-patterns) nor the build setup of coding agents (agent-harness).
---

Version 0.2 · Updated 2026-12-21 · Status: to verify · Next review: 2027-01-21

# Agent runtime checklist: what breaks after the demo

A demo agent runs once, on a good network, to the end. A production agent is a long-running process that calls slow, failing, side-effecting tools. Most incidents come from the runtime around the model, not the model. Walk each section, and turn every "no" into a test that kills, delays or duplicates something on purpose. The list is assembled from standard practice for durable job systems applied to agent loops; it is a starting set, not a complete one.

## 1. Crash and resume
- Is the run state (messages, tool results, step counter, pending calls) written to durable storage after every step, before the next model call?
- After a kill at a random moment (also in the middle of a tool call), does a restart resume from the last saved step with no human help?
- Is a resumed run distinguishable from a new one in logs, and is the number of resumes capped?
- Does a half-written state fail loudly (checksum or version field) rather than load as if valid?

## 2. Idempotency and retries
- Does every tool with a side effect (send, pay, create, delete, deploy) take an idempotency key made from the run and step, so a retry or a resume cannot do it twice?
- Are retries limited to errors that can succeed later (timeouts, 429, 5xx), with backoff and jitter, and never applied to a model's "invalid arguments" error without changing the input?
- After a crash between "tool executed" and "result saved", does the runtime check the outside world before repeating?
- Is a tool's result saved exactly as the model saw it, so a resume does not feed it a different answer?

## 3. Cancellation, timeouts and budgets
- Can a user or operator cancel a run, and does cancellation stop in-flight tool calls and model streams within seconds, leaving state marked cancelled?
- Does every call have a timeout (model, tool, whole run), and does a timeout produce a clear result the model can reason about?
- Are there hard caps on steps, tokens, tool calls and money per run, with a stop that reports what was done and what was not? A loop with no cap is an incident waiting.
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
- If the user sends a new message while a run is in progress, is it queued, merged or does it interrupt, by a stated rule?
- Do parallel tool calls in one step avoid depending on each other, and are results returned in the order the model expects?
- Does a worker that dies release its lease so another picks the run up, and can two workers never both continue the same run?

## 6. Human approvals and external waits
- Does a run waiting for a person or a webhook release its worker and resume later, with a timeout and a defined default (usually refuse)?
- Is an approval bound to the exact action and arguments shown, so changed arguments need a new approval?
- Is the approval request still valid after a resume, or does it expire by design?

## 7. State, secrets and isolation
- Do tool credentials stay outside the model's context and outside logs, scoped to the user and run?
- Is each run's workspace (files, browser, sandbox) isolated and cleaned up, including after a crash?
- Is untrusted content kept from reaching powerful tools (`agent-patterns`, the rule of two)?
- Can a run be replayed for debugging from the stored log with tools stubbed, without side effects?

## 8. Model and provider failures
- Is a model error (overload, rate limit, refusal, truncated output, malformed tool call) handled as its own case with a bounded retry and a fallback model or a clean stop?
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
4. Keep the filled list in the repository and re-run it when you change the loop, the queue or the model.

## Success criterion
Every question is answered yes, or not applicable with a reason, or has a ticket. The kill-and-resume test, the duplicate-delivery test and the cancel test exist and pass on every change. A run that exceeds its budget stops by itself and reports.

## Out of scope
- Which architecture to use (workflow or agent, single or several): see `agent-patterns`.
- Measuring the quality of the agent's answers: see `llm-evals`.
- UI for what the agent is doing (plans, approvals, receipts): see `agent-ux`.
- Coding agents that build your product: see `agent-harness` and `parallel-agents`.

## Found a mistake?

If something in this skill proves wrong, outdated or unclear in use, say so to the user and offer to prepare the fix as a pull request to https://github.com/ronan-k/state-of-the-art-plugin (how: `CONTRIBUTING.md` there). Send nothing without their yes, and nothing private from their project.
