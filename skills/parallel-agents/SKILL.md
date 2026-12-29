---
name: parallel-agents
description: Use when several coding agents work at the same time on one product or repository (for example console, mobile app, server and demo moving in parallel), or when deciding whether to: picking subagents vs separate sessions vs a scripted fan-out vs agent teams vs one machine per agent, isolating files, ports and databases, splitting ownership so agents never edit the same files, writing the shared interface contract (API, types, events) before they start, merge order, steering, and the cost of a multi-agent run. Use it when parallel agents overwrite each other, fight over a dev server or database, drift apart on an interface, or burn tokens. Not for agents inside your product and whether that feature needs several (agent-patterns), how to write a safe migration (database-migrations), the builder/evaluator split and its done-contract (agent-harness) nor for day-to-day basics and cost habits with one agent (claude-code-fundamentals).
---

Version 0.5 · Updated 2026-12-27 · Status: active · Next review: 2027-03-21

# Running agents in parallel

## 1. Pick the lightest setup that works
| Setup | Use when | Cost |
|---|---|---|
| **One session** | Sequential work, same files, many dependencies | Lowest |
| **Subagents** | Focused side tasks where only the result matters (research, review, a test run) | Low: results come back summarized |
| **Separate sessions, each in a git worktree** | Independent features or layers you steer yourself | One context per session |
| **Scripted fan-out** (a workflow script, or `/batch`, that launches many subagents, each unit in its own worktree) | The same job repeated over many independent units: migrate each module, review each file, research each question | High and fast: dozens of agents at once. Read the projected size before confirming |
| **Agent team** (lead plus teammates, shared task list, direct messages) | Teammates must discuss, challenge each other or coordinate across layers | High: grows with each teammate. Still experimental and off by default in Claude Code (December 2026), interactive sessions only |
| **One machine per agent** (a cloud session, or a container, with its own dev server and a preview URL) | A real stack where worktrees still collide on the database, ports or a dev server that runs in one place only | Infra cost, least mental clutter |

A swarm of sub-agents working under one orchestrator on a single feature is the setup to avoid (one practitioner's view, consistent with the rule above): intent is lost at each hand-off, and no one holds the whole. Prefer one agent per independent deliverable, or one builder and an outside judge.

Teams are best for research, review, new modules each owned by one teammate, and debugging with competing hypotheses. Start with review or research before parallel implementation.

Whether more than one agent pays at all follows the three cases in `agent-patterns` ("One agent or several"). Applied to a repository: parallelize independent deliverables, never one feature split by role; an outside judge is the exception (`agent-harness`).

## 2. Isolate everything an agent touches
- **Files**: one worktree per agent (`claude --worktree <name>`, or `isolation: worktree` in a subagent definition). Add `.claude/worktrees/` to `.gitignore`. A worktree is a fresh checkout: install dependencies there, and list gitignored files it needs (such as `.env`) in `.worktreeinclude`.
- **Ports**: give each agent its own range (agent 1: 3100-3199, agent 2: 3200-3299…) through an env file in its worktree.
- **Database**: one per agent: a database branch, a separate schema, or a Docker Compose project name per worktree. Never two agents migrating the same database.
- **Proof**: each agent must hand back evidence a human can check without setting anything up: test output, a short screen recording, or a live preview URL. A good closing prompt: "give me irrefutable evidence that this works".

## 3. Split by ownership, not by step
- Each agent owns **a set of files** (a package, a layer, a screen). Two agents editing the same file overwrite each other.
- Size tasks as self-contained deliverables (a function, a screen, a test file). Aim for 5-6 tasks per teammate so the lead can reassign.
- Start with **3-5 agents**. Three focused agents often beat five scattered ones; coordination overhead grows with each one.

## 4. Write the interface contract first
Before parallel work starts, one agent (or you) writes and **commits to the main branch** the interface the others build against:
1. The shared shapes: API schema (OpenAPI, tRPC or zod types), events, database tables that cross boundaries, error codes.
2. Example payloads for every call, including errors and empty results.
3. Who owns each side, and the rule: **a contract change goes through the lead**, is committed to main first, then every agent rebases.
4. A contract test on each side (the server satisfies the schema; each client parses the examples), so drift fails a build instead of surfacing at demo time.

Pass the contract **by path** in every spawn prompt; teammates don't inherit the lead's conversation, only the project's CLAUDE.md, skills, MCP servers and their spawn prompt.

## 5. Merge in dependency order
1. Contract (already on main).
2. Producers: server, database migrations (see `database-migrations`).
3. Consumers: console, app, demo, each rebased on the latest main.
4. After each merge, run the whole test suite on main, not only the agent's own tests.

Small, single-purpose diffs land faster and conflict less.

## 6. Steer while it runs
- Check in on each agent; redirect approaches that aren't working. A team left unattended wastes effort.
- If the lead starts doing the work itself, tell it to wait for its teammates. If it declares victory early, tell it to keep going.
- Add quality gates with hooks: a `TaskCompleted` hook that exits with code 2 blocks completion and sends feedback (for example "tests must pass").
- Pre-approve routine commands before spawning a team, or permission prompts pile up in the lead.

## 7. Keep the bill proportional
- Token use grows roughly linearly with the number of active agents.
- Choose the model per role with the rule of `claude-code-fundamentals`: the lead or the hard part on the strongest, routine workers on a cheaper one.
- Keep spawn prompts focused; shut down agents as soon as their task is done.
- Prefer subagents over a team when only the result matters.
- A scripted fan-out has no natural brake: set its agent cap, and try it on three units before three hundred.
- The single-session cost habits (`/usage`, `/clear`, context size) are in `claude-code-fundamentals`.

## 8. Keep a long-running fleet moving (reported: one product, three weeks)
When agents run for days, the expensive failures are stalls, not mistakes. Three stalls happened: a single slow test turned `main` red and every agent waited on another for ten hours; a plan's spend limit was reached and the whole fleet stopped for two and a half days with no red build to show it; a merged change waited a day to reach production behind a slow merge queue.
- **Always at least one agent working.** A scheduled watchdog (hourly) checks that one agent is active and that none has waited on another for over an hour; it restarts the blocked one and tells the coordinating agent, never the owner. Add a time limit to every freeze of `main` (one hour, start time written on it); after that the owner of the pipeline lifts it or cancels the deploy.
- **Detect a stop that no build explains.** A watchdog tick that fails with a spend-limit or usage error, or two agents failing at once, raises one alert with the resume time, then one message when the first clean tick returns. No rule in CI fixes this; only pacing does (below).
- **Short path from merge to production.** Agents talk to each other directly instead of through a relaying coordinator; each agent runs the complete build and type check locally before it joins the shared test train; deploy what is merged as soon as the head is green, in waves, with `main` frozen only during the wave.
- **Pace the quota like a budget.** Put today's allowance at remaining quota divided by days left to the reset: no rush on the first day, speed up in the last days only if some remains. Two gauges matter, the weekly all-model one and the premium model's own credit; keep them close to each other and both near 100% at the reset, because an early premium model run-out and an early weekly run-out are different stops. Read the gauges from a file a scheduled job saves hourly rather than from a person's screenshots. A change of plan or a one-off reset moves the baseline: re-measure how many percent a typical session costs before you size the next batch.
- Choose the default model for new agents from the gauges: when the premium model runs ahead of the week, new agents start on the cheaper model and the premium one is kept for architecture, risky code and prompts.

- **A permission granted once is written where every session reads it.** In one project the same approvals were asked again, reworded, several times in two days, because each new session started without them. Record the scope of each standing approval, and count repeat questions as a defect.

## Success criterion
No two agents ever edit the same file, each has its own ports and database, the contract was on main before any agent started, every merge was followed by a green full-suite run, and each agent handed back checkable evidence. For a fleet that runs for days, a watchdog restarts a blocked agent within the hour, every freeze of `main` has a time limit, and the quota is paced against the days left.

## Out of scope
- Separating builder and judge inside one piece of work, and the contract of what "done" means: see `agent-harness`.
- Agents inside your product: see `agent-patterns`.
- Basics of working with one agent, including context and cost habits: see `claude-code-fundamentals`.
- Safe schema changes while several branches are live: see `database-migrations`.

## Found a mistake?

If something in this skill proves wrong, outdated or unclear in use, say so to the user and offer to prepare the fix as a pull request to https://github.com/ronan-k/state-of-the-art-plugin (how: `CONTRIBUTING.md` there). Send nothing without their yes, and nothing private from their project.
