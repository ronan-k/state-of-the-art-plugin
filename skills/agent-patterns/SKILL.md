---
name: agent-patterns
description: "Use when designing an LLM feature or agent system and choosing its architecture: single call, workflow (prompt chaining, routing, parallelization, orchestrator-workers, evaluator-optimizer, plan-and-execute) or autonomous agent, plus when a feature needs several agents and when one agent with skills does better, tool design, and the design rule for an agent that reads untrusted content and holds tools (prompt injection). Gives a decision procedure that starts from the simplest option. Not for day-to-day use of Claude Code itself (see claude-code-fundamentals), measuring the feature's quality (llm-evals) nor the screen where the agent's work appears (agent-ux) nor running several coding agents on one repository (parallel-agents)."
---

Version 0.3 · Updated 2026-12-13 · Status: active · Next review: 2027-03-13

# Agent patterns: pick the simplest one that works

## Core rule
Start with the **simplest solution that works**, often a single well-built LLM call with retrieval and a few examples. Add a pattern only when it **measurably** improves results. Every step up trades latency and cost for performance.

- **Workflow**: LLM calls and tools follow paths written in code. Predictable. Good for well-defined tasks.
- **Agent**: the LLM decides its own steps and tool use in a loop. Flexible. Good when the steps can't be known in advance.

The building block of both is the **augmented LLM**: a model with retrieval, tools and memory, behind a well-documented interface (MCP is one way to wire tools in).

## The patterns

| Pattern | How it works | Use it when | Watch out |
|---|---|---|---|
| **Prompt chaining** | Fixed sequence of calls, each using the previous output, with optional code "gates" between steps | The task splits cleanly into fixed steps (outline, then draft, then polish) | Adds latency |
| **Routing** | A first step classifies the input and sends it to the right specialist prompt, tool or model | Categories are distinct and classification is reliable; also to send easy questions to a cheap model and hard ones to a strong one | A bad classifier ruins everything downstream |
| **Parallelization** | *Sectioning*: independent parts run at once, then merge. *Voting*: the same task runs several times | You need speed, several perspectives, or more confidence (separate guardrail check, several reviewers of one codebase) | Merging results needs its own logic |
| **Orchestrator-workers** | A lead model decides the subtasks at run time, hands them out, then combines the results | Subtasks can't be predicted in advance (edits across many files, deep research) | Differs from parallelization because subtasks are not predefined |
| **Evaluator-optimizer** | One model produces, another grades and gives feedback, in a loop until good enough | Clear evaluation criteria exist and iteration measurably helps (translation, a set style, code that must pass tests) | Needs a stop condition; a fresh evaluator judges more honestly |
| **Plan-and-execute** | Write the full step list first, then work through it | Long tasks where agents get lost (migrations, multi-day projects) | Re-plan when reality diverges |
| **Reflection** | The model rereads its own answer and fixes mistakes before showing it | First drafts are usually wrong somewhere (code, math, facts) | Weaker than an outside evaluator |
| **Autonomous agent (ReAct loop)** | Think, act with a tool, observe the result, think again, until done or blocked | Open-ended problems whose number of steps can't be hardcoded, and only where you trust the model's decisions | Higher cost and compounding errors: test in a sandbox, add guardrails and a max iteration count |
| **Human-in-the-loop** | The agent stops and waits for a yes before risky actions | Payments, deleting data, sending messages, pushing to production | Put checkpoints where mistakes are irreversible, and only where the person can judge the action: people approve almost every prompt they are shown, so approval is not a security boundary on its own |

Real systems usually **stack two or three** of these.

## Decision procedure
1. Can one optimized call (good prompt, retrieval, examples) do it? Measure. If yes, stop.
2. Are the steps known in advance? Use a **workflow**: chaining for a fixed order, routing for distinct input types, parallelization for independent parts.
3. Are the subtasks only knowable at run time? Use **orchestrator-workers**.
4. Is there a clear quality criterion? Wrap the output in an **evaluator-optimizer** loop.
5. Is the problem open-ended with an unknown number of steps? Only then use an **autonomous agent**, with sandboxing, a stop condition and **human-in-the-loop** checkpoints on irreversible actions. Start with **one** agent (next section).
6. Does it read content you don't control? Apply the rule of two below before adding any tool.
7. Re-measure after each addition. Remove what doesn't pay for itself. Compare two architectures on the same cases and look at **which cases flipped**, not only the total (see `llm-evals`).

## One agent or several
The instinct is a router in front of specialist agents, or one specialist per role. Recent first-party reports point the other way: **one agent loop, with skills it loads when needed and tools whose definitions load on demand**, often matches or beats both the giant prompt and the team of subagents, for less cost and delay. So routing and orchestrator-workers are options to justify, not defaults.

Several agents pay in three cases:
- **Context**: a side task (a broad search, a long log) would flood the main agent's window, and only its conclusion is needed.
- **Independent work** that can run at the same time.
- **Conflict**: two jobs need tools or instructions that contradict each other.

Outside those, each hand-off loses what the previous agent knew, and the run costs several times the tokens. Don't split one task among specialists who share it. Stages that hand over a finished file (a spec, then a build) and a judge who looks from outside are different: see `agent-harness`. Keep the writing in one agent; let extra agents add judgment from a clean context (a reviewer, a verifier, a stronger model consulted on a hard point).

**Context is the budget.** Whatever the shape: load instructions and tool definitions when they are needed, not all at the start; keep bulky intermediate data out of the window (below); for memory across sessions, tell the model what the memory is for rather than dictating what to write, keep the always-loaded part a short index, and treat stored memory as content that can carry an injection.

## Tool design (the agent-computer interface)
- Give tool definitions as much care as the main prompt. Spend real time here.
- A tool should be obvious from its name, description and parameters, as if written for a new junior developer. Include example usage, edge cases, input format rules and the boundary with similar tools.
- Pick formats the model writes easily: close to common internet text, with room to think first, and no overhead like counting lines or escaping code inside JSON.
- Mistake-proof the arguments. Example: requiring absolute file paths instead of relative ones removed a whole class of errors.
- Test many inputs, look at the mistakes, iterate.
- **Shape tools around what the user wants done**, not one tool per API endpoint: a tool that returns the answer beats three the model must chain.
- **Few tools in view.** Choice gets worse as definitions pile up (past a few dozen). Load definitions on demand through a tool-search step, and group rarely used ones behind a skill.
- **Let the model write code that calls the tools** when a task moves a lot of data between them: the intermediate results stay in the sandbox and only the outcome enters the context.
- **Search tools: ask for the question, not a guessed answer.** Agents tend to put an assumed fact in a search query (a made-up price, version or date), which biases the results toward it. One practitioner measured this in about a third of low-effort runs and fixed most of it with two sentences in the prompt: "write queries from what you do not know yet; never put a value you have not read in a source into a query". Check your own agent by reading a sample of its queries.
- **Put the permission and precondition checks inside the tool**, and return a refusal the model can read and act on, rather than hoping the prompt prevents the call.

## Untrusted content: the rule of two
Anything the agent reads that you didn't write (a web page, an email, a file, a tool result, a stored memory) can contain instructions, and no prompt reliably makes a model ignore them. So decide it in the architecture. Within one session an agent should hold **at most two** of:
1. it processes **untrusted content**;
2. it can reach **private data or systems**;
3. it can **change state or send data out** (write, pay, email, call any URL).

If a feature needs all three, split it (a reader with no tools hands a constrained result to an actor that never sees the raw content), or put a human approval on the third, for actions the person can actually judge. Enforce it **outside the model**: network egress limits, credentials kept out of the sandbox where generated code runs, scoped tokens. An allow-list of destinations is itself a way out if any allowed host can be written to.

## Frameworks
Frameworks speed up the start but hide prompts and responses and invite over-engineering. Start with the LLM API directly. If you use a framework, know what runs underneath.

## Success criterion
The chosen architecture is the simplest one whose measured quality meets the target, every added pattern and every extra agent has a measured gain, every irreversible action sits behind a human checkpoint, and no agent holds untrusted content, private access and the power to act at once without an enforced limit outside the model.

## Out of scope
- Using Claude Code day to day (context, plan mode, shortcuts): see `claude-code-fundamentals`. Running several **coding** agents on one repository: `parallel-agents`.
- Measuring whether the architecture is good enough, and grading agents: `llm-evals`.
- The web app's own security baseline: `web-app-security`.
- Model ids, parameters, caching and SDK calls of the Claude API: the external `claude-api`.
- Domain uses of the evaluator-optimizer loop: a whole build in `agent-harness`, interfaces in `anti-slop-ui`, motion in `ai-motion-design`.
- How the agent's plan, approvals, activity and receipts appear on screen: `agent-ux`. This skill decides where a human checkpoint sits; that one designs it.

## Found a mistake?

If something in this skill proves wrong, outdated or unclear in use, say so to the user and offer to prepare the fix as a pull request to https://github.com/ronan-k/state-of-the-art-plugin (how: `CONTRIBUTING.md` there). Send nothing without their yes, and nothing private from their project.
