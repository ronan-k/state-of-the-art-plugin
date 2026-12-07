---
name: agent-patterns
description: Use when designing an LLM feature or agent system and choosing its architecture: single call, workflow (prompt chaining, routing, parallelization, orchestrator-workers, evaluator-optimizer, plan-and-execute) or autonomous agent, plus human-in-the-loop and tool design. Gives a decision procedure that starts from the simplest option. Not for day-to-day use of Claude Code itself (see claude-code-fundamentals).
---

Version 0.1 · Updated 2026-12-05 · Status: active · Next review: 2027-03-05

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
| **Human-in-the-loop** | The agent stops and waits for a yes before risky actions | Payments, deleting data, sending messages, pushing to production | Put checkpoints where mistakes are irreversible |

Real systems usually **stack two or three** of these.

## Decision procedure
1. Can one optimized call (good prompt, retrieval, examples) do it? Measure. If yes, stop.
2. Are the steps known in advance? Use a **workflow**: chaining for a fixed order, routing for distinct input types, parallelization for independent parts.
3. Are the subtasks only knowable at run time? Use **orchestrator-workers**.
4. Is there a clear quality criterion? Wrap the output in an **evaluator-optimizer** loop.
5. Is the problem open-ended with an unknown number of steps? Only then use an **autonomous agent**, with sandboxing, a stop condition and **human-in-the-loop** checkpoints on irreversible actions.
6. Re-measure after each addition. Remove what doesn't pay for itself.

## Tool design (the agent-computer interface)
- Give tool definitions as much care as the main prompt. Spend real time here.
- A tool should be obvious from its name, description and parameters, as if written for a new junior developer. Include example usage, edge cases, input format rules and the boundary with similar tools.
- Pick formats the model writes easily: close to common internet text, with room to think first, and no overhead like counting lines or escaping code inside JSON.
- Mistake-proof the arguments. Example: requiring absolute file paths instead of relative ones removed a whole class of errors.
- Test many inputs, look at the mistakes, iterate.

## Frameworks
Frameworks speed up the start but hide prompts and responses and invite over-engineering. Start with the LLM API directly. If you use a framework, know what runs underneath.

## Success criterion
The chosen architecture is the simplest one whose measured quality meets the target, every added pattern has a measured gain, and every irreversible action sits behind a human checkpoint.

## Out of scope
- Using Claude Code day to day (context, plan mode, shortcuts): see `claude-code-fundamentals`.
- Domain uses of the evaluator-optimizer loop: interfaces in `anti-slop-ui`, motion in `ai-motion-design`.
- How the agent's plan, approvals, activity and receipts appear on screen: `agent-ux`. This skill decides where a human checkpoint sits; that one designs it.

