---
name: agent-ux
description: "Use whenever you design or build the screen of a product where an AI agent acts for the user (copilot panel, agent console, chat with tool calls, background agent, a card inside another assistant): what to show before it acts (plan, autonomy level, approvals), while it works (steps, tool calls, stop and pause, streaming that stays stable), and after (receipts, undo, evidence, escalation), which trust signals to measure, plus which ready-made components and generative-UI protocols to build it from, including the library of 159 parts shipped in this skill's `components/` folder (customer and operator screens, brands, words that visibly become actions, voice mode). Use it when someone asks for \"a chat UI for our agent\", \"show what the agent is doing\", \"human approval\", \"agent activity log\" or says users don't trust the agent. Not for choosing the agent's architecture or where checkpoints go in the workflow (agent-patterns), general loading, empty and error states (ui-states-feedback), animation timing (ui-motion) nor the visual identity (anti-slop-ui)."
---

Version 0.9 · Updated 2026-12-29 · Status: active · Next review: 2027-01-07

# Agent UX: the control surface, not the chat box

An agent that answers can be wrong and you ask again. An agent that **acts** changes things: it sends, books, pays, deletes. A chat transcript is the wrong shape for that. The user has to rebuild from scrolling text what was done, cannot stop it, and gets "Done" with no way to see or undo the change. Asked for an agent UI, a coding agent builds the transcript by default. Build the control surface instead: what lets a person set the goal, supervise, and recover.

Status: reported (built from published pattern work and vendor guidelines opened on 2026-12-07 and again on 2026-12-23, some through a fetch tool's extraction; not yet proven in one of the owner's projects). Sections 4 and 7 rest on practitioner articles only.

## 1. Sort the agent's actions by risk first
List every tool the agent can call and put each in one row. The row decides the UI; don't design one treatment for all.

| Action | Examples | What the UI owes the user |
|---|---|---|
| Read only | search, fetch, summarize | Visible step, sources |
| Reversible write | draft, label, move, edit a record | Receipt with **Undo** |
| Costly or hard to undo | send a message, pay, delete, change permissions, post publicly | **Plan shown and approved before it runs**, then a receipt |

The rows sort actions by how hard they are to take back. Length is a second, separate question: any run that lasts more than a minute or so, or costs money, also gets progress, a budget, pause and stop, whatever its row.

Which actions need a human checkpoint is an architecture decision (`agent-patterns`, which also explains why people approve almost every prompt they are shown); this table decides what each one looks like. On screen, that means approvals on the third row only, asked at the level of the **plan**, which people do push back on, rather than once per step.

If every tool is in the first row (the agent only reads and answers), a good chat is enough: keep the streaming and evidence parts below and skip the rest.

## 2. Before it acts
- **Plan preview**: the steps in plain words, with three exits: go, edit, or do it myself. Show the real targets ("email 3 people: A, B, C"), not a summary of intent.
- **A step that reports another step comes after it**: an email telling the customer that their refund is done is listed in the plan as a later step, described by what it will say ("then tell the customer the refund of 89 EUR is done"). Its text is produced from what the refund returned, so no sendable draft saying "we have refunded" exists before that. If the refund is refused, cancelled or undone, the reporting step leaves the plan or is rewritten; it is not left on screen as a draft.
- **An undo is a step that goes back over what reported the action**: when an action is undone, voided or cancelled after it ran, the undo runs as a step of its own and revisits every text that said the action was made. The plan step shows undone; a note or a closing answer that reported it is rewritten, or marked as no longer true right where it stands; a draft still waiting that announces it (an email giving the new address, "we have refunded") is withdrawn or rewritten and cannot be approved as it was. An entry in the timeline does not correct a text left wrong elsewhere, and whatever the agent writes after the undo is built from the state after it.
- **Autonomy level** per kind of task, not one global switch: watch only, propose, act after approval, act alone on tasks approved before. New workflows start low; the user raises it as trust builds. Show the current level wherever the agent works.
- **Scope**: say what the agent can and cannot reach (accounts, tools, data) before the first run, and let the user see and edit what it remembers.
- **The product checks the proposal, not only the person**: before a costly action is offered for approval, code outside the agent compares its target and amount with the records the request came from (the ticket, the order, the invoice), shows that comparison beside the plan, and blocks approval on a mismatch until a person picks the right target. The agent's own account of why it chose a target is not a check.
- **An approval is enforced by the server, not by the button** (same reason as the checks that live inside the tool in `agent-patterns`: a control the client can skip is not a control). The tool call waits on the server until an approval arrives that the client can't forge; a modified page must not be able to skip it. An approval offers approve, edit (the user's corrected arguments replace the agent's) and cancel, and expires if left unanswered.

## 3. While it works
- **Live steps**: what it is doing now, what is done, what is next, each tool call named in the user's words ("Searching your calendar") with details one click away. A bare spinner or "Thinking…" for more than a few seconds reads as stuck.
- **Stop is always reachable** and says what happens to partial work. Stopping is a request that a running tool may not honour: show "stopping" until the server confirms, then what finished anyway. Long runs also get pause and resume.
- **Reasons, short**: "because you asked for X, I did Y", tied to something the user said. Not a raw log, not the model's full reasoning.
- **Doubt is shown**: when the agent is unsure or the request is ambiguous, it asks, offers two or three options, or hands off to a person. It does not guess silently, and a later block by the interface is no reason to guess: when two records fit, the question comes before the proposal. Flag low-confidence results so they get read more carefully.
- **Budgets** for long runs: time and cost so far against the limit the user set; ask before crossing it.
- **Streaming that doesn't fight the reader**: follow the bottom only while the user is at the bottom; stop following the moment they scroll up, select text, search or use the keyboard, and offer a "jump to latest" button; start each new turn near the top of the view with a glimpse of the previous one, rather than pinned to the bottom; batch updates per frame; don't render half-arrived Markdown (broken tables and code fences that snap into place); reserve space so content above doesn't shift.
- **Presence**, if the agent has a face or voice: a small set of states (idle, listening, thinking, speaking) driven by real events, never animation for its own sake. Timing rules are in `ui-motion`.

## 4. After it acted
- **Receipt for every action**: what changed, where, when, by which agent, with a link to the thing and an **Undo** where one exists. If undo expires, say when.
- **What the agent writes reports the state, not the plan**: a note, a summary, a status line or its closing answer is built from what each action returned. A step that waits for approval, was only drafted, was refused or was stopped is written as waiting, drafted, refused or stopped, never as done. This matters most when the agent may write notes alone while its refunds or messages are held back. A draft meant for someone outside (an email to the customer) follows the same rule: it does not say "we have refunded" before the refund returned. The label "draft" does not make a false sentence safe to approve (section 2: a step that reports another step comes after it).
- **Activity timeline**: all receipts in order, filterable, with status (done, running, undone, failed). This is where "what did it do while I was away?" gets answered, outside the chat.
- **Evidence**: sources and data behind a result, facts separated from assumptions, with a way to challenge or re-run. Curated evidence, not a dump.
- **Failure is a state, not an apology**: say what was done, what was not, and offer resume, retry or hand-off with the plan kept (see `ui-states-feedback` for error wording).

## 5. Layout: get the work out of the transcript
Chat is the input, not the whole product. Keep the conversation for intent and questions; put tasks, results and receipts in their own surfaces (a task list with owner and status, an artifact or canvas beside the chat, a timeline). When the answer is a choice or a form, render the control (generative UI) instead of asking the user to type it; nothing is sent until they confirm.

When your interface is a card **inside someone else's assistant** (an MCP App in a host chat), the host's rules apply, and the vendors' guidelines agree on them: one job per card with at most two actions, no nested scrolling or tabs, no second chat input. Show the current state in the card itself too, not only in the model's text (one vendor asks for it; it is sound everywhere). Two things the card cannot count on: that the host asks the person before an action (some hosts let people choose when they are asked, so your server still enforces the approval), and browser storage, which a host can empty when it changes the card's origin. Reload state and receipts from your backend.

## 6. Build from existing parts
Don't hand-draw a chat. Start from component sets made for this, then restyle them with the project's tokens (`design-md`): plan, task, tool call, confirmation, reasoning, sources, checkpoint and prompt-input patterns exist ready-made. Names, protocols for agent-driven UI (MCP Apps, A2UI, AG-UI, which combine rather than compete) and pattern catalogs to study are in [`resources.md`](resources.md). This field moves monthly: check the current docs before choosing.

**A library ships with this skill** in [`components/`](components/): 159 dependency-free Web Components for both sides of an agent that acts (the customer's phone screens and the operator desk), nine brands that change layout and motion as well as colour, a scene where the user's words fly to what they act on and halt at a gate for costly steps, moods that change tempo and wording, voice mode, a refund-desk demo and a React registry in the shadcn format (168 items; the first 101 installed, built and rendered once, on 2026-12-22, in Next.js 16 / React 19, before they were renamed to the `agent-ux-` prefix, not re-run since; the rest tested the same way that day; React 19 or later required). When to use it rather than build, how to install it, the motion grammar and what was not tested: [`components.md`](components.md). For the ordinary elements around the agent (a button, a field, a list row, a drawer, a page layout), `components/variations/` holds 986 versions of 120 elements as plain code to paste, in [`components-variations.md`](components-variations.md). Every part is listed in [`components-catalogue.md`](components-catalogue.md), and each brand's motion is described in plain words for other stacks in [`components-motion.md`](components-motion.md). Nothing in it runs unless you serve it.

## 7. Measure trust, not just task success
Track with the product's own analytics: plans accepted without edits, share of actions undone (a task type undone often should lose its autonomy), how often the agent escalates and whether the task then succeeds, stops mid-run, and "why did it do that?" support requests. Tie these to the eval set of the feature (`llm-evals`).

## Success criterion
Every tool is in a risk row; no costly action runs without an approved plan, and approvals are enforced on the server; every action leaves a receipt, with undo where possible; a user returning after a long run can tell from the timeline alone what happened; stop works at any moment; and scrolling up during a stream is never interrupted.

## Out of scope
- Whether to use a workflow or an agent, where human checkpoints sit in it, and what the agent may reach when it reads untrusted content: `agent-patterns`.
- Loading, empty and error states in general: `ui-states-feedback`. Forms inside approvals: `forms-ux`.
- Animation of steps and presence: `ui-motion`. The look: `anti-slop-ui`. Accessibility of live regions and status messages: `accessibility`.

## Found a mistake?

If something in this skill proves wrong, outdated or unclear in use, say so to the user and offer to prepare the fix as a pull request to https://github.com/ronan-k/state-of-the-art-plugin (how: `CONTRIBUTING.md` there). Send nothing without their yes, and nothing private from their project.
