# Agent UX: components, protocols and pattern catalogs

Companion to `agent-ux`. The skill says what the screen must do; this file says what to build it from and where to study shipped examples.

Checked 2026-12-07, and again on 2026-12-23 against the projects' own pages. "Checked" means the page or its official docs were opened that day; "listed" means it comes from directories and was not opened. This area changes monthly: confirm names and status before you depend on one.

## 1. Components (React unless noted)

| Set | What it gives | Notes |
|---|---|---|
| shadcn/ui AI Elements | Copy-in patterns built from shadcn/ui components: chat, message, prompt input, plan, task, tool, confirmation, reasoning, chain of thought, sources, inline citation, checkpoint, queue, subagent, terminal, test results, context usage | No package: the code lands in your project. New projects start here. Checked |
| AI SDK Elements (elements.ai-sdk.dev) | The earlier Vercel set the above replaces | **Retired** at the end of November 2026; the site is being redirected to shadcn's. Copied code keeps working. shadcn's page maps 26 old files to a replacement; the others (artifact, canvas, sandbox, web preview, and the Rive-based presence component among them) have none, only a hint on how to build them. For presence, see Rive below. Checked |
| assistant-ui | Headless chat primitives plus a runtime: threads, branching, streaming, attachments, tool calls rendered as components | Works with several agent backends. Checked (package page) |
| CopilotKit | Chat UI plus an agent runtime and shared app state, for a copilot embedded in an existing app; its makers also maintain AG-UI | MIT. Checked (repository) |
| 21st Agent Elements | Agent components published as a shadcn-compatible registry | MIT; no update since spring 2026. Checked |
| Streamdown | Renders Markdown while it streams, tolerating unfinished syntax, with memoized rendering of blocks | Apache-2.0. Checked |
| Stream Agents voice UI | Voice-agent visualizations with idle, connecting, listening, thinking, speaking states (React, React Native, Compose, iOS) | Replaces the older Stream Chat AI component pages. Checked |
| Rive | State-machine assets for a mascot or orb, driven by the app through data binding | Older files use "inputs"; new work should use data binding. Checked |

Choose by backend first (which agent framework emits the events), then by how much of the look you need to own. Whatever you pick, replace its default values with the project's tokens before use.

## 2. Protocols for agent-driven interfaces

| Protocol | What it standardizes | Status |
|---|---|---|
| MCP Apps | An MCP server ships an interactive HTML interface (declared as a `ui://` resource, linked to a tool) that the host renders in a sandboxed frame inside the conversation; hosts without support fall back to text | Official MCP extension since January 2026, supported by several assistants. Checked |
| A2UI | The agent describes what to show; each app draws it with its own native components, on web and mobile | Version 1.0 released November 2026 by Google (Apache-2.0); not every renderer has caught up with 1.0 yet; also runs inside MCP Apps. Checked |
| AG-UI | Event stream between an agent backend and a frontend: steps, state sync, tool calls, and interrupts for approvals (approve, edit, cancel, expiry) | Open protocol (MIT); a transport, not a way to describe UI: A2UI can travel over it. Checked |
| MCP itself (specification 2026-07-28) | A server that needs an answer returns `input_required` and the client retries with it; the client must let the person decline or cancel, and review a form before it is sent. The Tasks extension adds durable handles for long calls (working, input required, completed, failed, cancelled) | Core specification for the first; Tasks is an extension in beta. Cancelling a task is a request the server may not honour. Checked |

Rule of thumb: inside someone else's assistant, MCP Apps; in your own app with your own design system, A2UI or plain components fed by an event stream such as AG-UI. They layer rather than compete (A2UI inside an MCP App, A2UI over AG-UI). All three keep the same duties from the skill: show the plan, confirm before sending, leave a receipt.

## 3. Pattern catalogs and guidance

| Source | What to take from it |
|---|---|
| "Designing for agentic AI" (Smashing Magazine, February 2026) | Six patterns across before, during and after an action (intent preview, autonomy dial, rationale, confidence signal, audit and undo, escalation), each with a metric. Checked |
| "Agent UX patterns" (HatchWorks) | Twelve production surfaces beyond chat (taskboard, timeline, start/stop, autonomy levels, plan-validate-execute, receipts, evidence, checkpoints, role cards, safe failure, memory controls, budgets) and a build order. Checked |
| "Designing stable interfaces for streaming content" (Smashing Magazine, May 2026) | Scroll and layout-shift problems of streamed output, with fixes. Checked |
| shadcn Message Scroller documentation | The scroll behaviour of a conversation: when to follow, when to stop, where a new turn starts, jump to latest. Checked |
| Vendor guidelines for apps inside an assistant (Microsoft 365 Copilot, OpenAI) | What a card in a host chat may and may not do. Checked (both) |
| Claude Code posts on permission prompts and auto mode (2026) | Measured behaviour of people facing approval prompts: the evidence for asking at plan level. Checked |
| Shape of AI | Catalog of AI interaction patterns by purpose (wayfinders, prompts, tuners, governors, trust builders, identifiers) with real examples. Checked (category pages) |
| AI UX Playground | Interactive demos; its agents category holds about twenty patterns (approval card, autonomy budget, marking what can be reversed, cost estimate before a task). Checked (the list and one demo) |
| Google People + AI Guidebook, Microsoft HAX Toolkit | Vendor guidelines for human-AI interaction in general: expectations, errors, feedback, control. Nothing specific to agents that act. Listed |
| Chrome: rendering streamed LLM responses | How to append and sanitize streamed output safely in the DOM, including partial Markdown. Checked |

## 4. Shipped products to look at
Search a design-reference library (see `anti-slop-ui/references.md`) for the pattern by name: "agent activity", "approval", "AI plan", "tool call". Coding agents, research agents and support copilots have gone furthest; study how they show a running task and a finished one before drawing yours.
