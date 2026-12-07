# Agent UX: components, protocols and pattern catalogs

Companion to `agent-ux`. The skill says what the screen must do; this file says what to build it from and where to study shipped examples.

Checked 2026-12-07. "Checked" means the page or its official docs were opened that day; "listed" means it comes from directories and was not opened. This area changes monthly: confirm names and status before you depend on one.

## 1. Components (React unless noted)

| Set | What it gives | Notes |
|---|---|---|
| shadcn/ui AI Elements | Copy-in patterns built from shadcn/ui components: chat, message, prompt input, plan, task, tool, confirmation, reasoning, chain of thought, sources, inline citation, checkpoint, queue, subagent, terminal, test results, context usage | No package: the code lands in your project. New projects start here. Checked |
| AI SDK Elements (elements.ai-sdk.dev) | The earlier Vercel set the above replaces | Copied code keeps working; shadcn's page maps each old file to its replacement. Includes a Rive-based presence component with idle, listening, thinking, speaking states. Checked |
| assistant-ui | Headless chat primitives plus a runtime: threads, branching, streaming, attachments, tool calls rendered as components | Works with several agent backends. Checked (package page) |
| CopilotKit | Chat UI plus an agent runtime and shared app state, for a copilot embedded in an existing app; speaks AG-UI | Listed |
| 21st Agent Elements | Agent components published as a shadcn-compatible registry | Listed |
| Streamdown | Renders Markdown while it streams, tolerating unfinished syntax and skipping unchanged blocks | Listed (AI SDK cookbook) |
| Stream Chat AI components | Voice-agent visualizations with ready, connecting, listening, thinking, speaking states (React Native) | Listed |
| Rive | State-machine assets for a mascot or orb driven by app inputs | Listed |

Choose by backend first (which agent framework emits the events), then by how much of the look you need to own. Whatever you pick, replace its default values with the project's tokens before use.

## 2. Protocols for agent-driven interfaces

| Protocol | What it standardizes | Status |
|---|---|---|
| MCP Apps | An MCP server ships an interactive HTML interface (declared as a `ui://` resource, linked to a tool) that the host renders in a sandboxed frame inside the conversation; hosts without support fall back to text | Official MCP extension since January 2026, supported by several assistants. Checked |
| A2UI | The agent describes what to show; each app draws it with its own native components, on web and mobile | Version 1.0 released November 2026 by Google; also runs inside MCP Apps. Checked |
| AG-UI | Event stream between an agent backend and a frontend: steps, state sync, tool calls, UI updates | Open protocol; a transport for A2UI among others. Listed |

Rule of thumb: inside someone else's assistant, MCP Apps; in your own app with your own design system, A2UI or plain components fed by an event stream such as AG-UI. All three keep the same duties from the skill: show the plan, confirm before sending, leave a receipt.

## 3. Pattern catalogs and guidance

| Source | What to take from it |
|---|---|
| "Designing for agentic AI" (Smashing Magazine, February 2026) | Six patterns across before, during and after an action (intent preview, autonomy dial, rationale, confidence signal, audit and undo, escalation), each with a metric. Checked |
| "Agent UX patterns" (HatchWorks) | Twelve production surfaces beyond chat (taskboard, timeline, start/stop, autonomy levels, plan-validate-execute, receipts, evidence, checkpoints, role cards, safe failure, memory controls, budgets) and a build order. Checked |
| "Designing stable interfaces for streaming content" (Smashing Magazine, May 2026) | Scroll, layout shift and partial-content problems of streamed output, with fixes. Listed |
| Shape of AI | Catalog of AI interaction patterns by purpose (wayfinders, prompts, tuners, governors, trust builders, identifiers) with real examples. Checked (category pages) |
| AI UX Playground | Interactive demos of agent patterns: approvals, checkpoints and restore, per-action autonomy, budgets, sandbox preview. Listed |
| Google People + AI Guidebook, Microsoft HAX Toolkit | Vendor guidelines for human-AI interaction: expectations, errors, feedback, control. Listed |
| Chrome: rendering streamed LLM responses | How to append and sanitize streamed output safely in the DOM. Listed |

## 4. Shipped products to look at
Search a design-reference library (see `anti-slop-ui/references.md`) for the pattern by name: "agent activity", "approval", "AI plan", "tool call". Coding agents, research agents and support copilots have gone furthest; study how they show a running task and a finished one before drawing yours.
