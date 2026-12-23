# Registry (React + Tailwind, shadcn format)

The kit is dependency-free Web Components (`vg-` prefix). This folder distributes all 159 parts
to React projects, and to coding agents that install through `npx shadcn add`,
as a registry in the shadcn format.

> **React 19 or later is required.** On React 18 the wrappers lose their `ref`, `className` and `disabled={false}`.
>
> **The 62 newest wrappers** (act, controls, inputs, data, layers) were run on 2026-12-22: all 168 items in one
> `npx shadcn@4.24.1 add` into a Next.js 16.5.3 app (React 19.3.1), `tsc --noEmit`, `next build`, and one page per
> library in headless Chrome. All 62 upgraded with no console or hydration message, and real clicks and keys reached the
> handlers of most of them. The same files also build and run with Vite 8 and React 19.
>
> **In React, your state owns the list.** `VgRowActions` never moves or removes a row itself: change your state in
> `onMove` and `onRemove`. A `VgTag` or `VgNotice` that is dismissed hides, and leaves when your state drops it.
>
> **Tested in one stack.** On 2026-12-22 all 101 items were installed in one `npx shadcn@4.24.1 add` from a local
> server into a fresh Next.js 16.5.3 app (React 19.3.1, TypeScript 5 strict, Tailwind 4.3, App Router, Turbopack,
> `shadcn init -d`), on one Mac, in headless Chrome:
>
> - **Types**: `tsc --noEmit` passes with `allowJs` on and off, on two pages and on 517 elements that carry the
>   props of the 365 examples in `docs/examples` (all 97 wrappers). Sample fields no element reads, and one
>   deliberately invalid surface, were removed from that data first.
> - **Render**: `next build` passes. One page holds one of each of the 97 wrappers, another the ten flagships and ten more
>   parts. Under `next start` and `next dev` every element upgraded and rendered (the toaster is empty until a toast is
>   shown), with no console, hydration or network error.
> - **Behaviour**, on the second page only: 16 event props of 15 parts received their event with its detail (all flagships
>   but the kinetic scene, which has none), and props changed after upgrade, booleans that default to true included.
>
> Both runs (the 101 items below and the 168 above) were made on the kit's items before the registry prefix was renamed to
> `agent-ux-` (item names, install paths and imports changed; the parts did not). Neither was run again on the
> `agent-ux-` items.
>
> **Not tested**: Remix, a `src/` layout, a published host, other browsers, the remaining event props
> (their names are checked against the source, their `detail` types come from the kit's documentation), and slots beyond
> plain children in `vg-async`, `vg-canvas-layout`, `vg-swap`, `vg-presence-list` and `vg-phone`. The two blocks
> were installed, type-checked and compiled on 2026-12-22; they were last rendered on 2026-12-21.
>
> What `node --test tests/` checks: the registry JSON, one item per part, that generated files match their sources, that
> each wrapper offers every prop of the running element, every event it emits and the methods it documents, and that each item ships the whole
> import closure of its files. The Web Components themselves are tested (see the rest of `tests/`).

## What a wrapper does

React 19 supports custom elements natively, but not comfortably: objects become `[object Object]` before
the element is defined, and `vg-*` event names cannot be subscribed to with `onXxx`. So every wrapper is
a few lines around one helper (`ux-react.tsx`):

| You write | The element gets |
|---|---|
| strings, numbers, booleans: `<VgReceipt tier="costly" />` | attributes in kebab-case (`undo-until`), so the first paint and server output are right; once the element is defined, React 19 sets single-word names (`busy`, `at`) as typed properties itself |
| objects, arrays, booleans that default to true: `plan={plan}` | DOM properties, set after every render when the value changed |
| `onUndo={(e) => ...}` | a listener for `vg-undo`; `e.detail` is typed; cancelable events accept `e.preventDefault()` |
| `className`, `style`, `id`, `slot`, `aria-*`, `data-*`, `ref` | passed through to the host element (Tailwind classes position and size it); `ref` is typed with the element's methods |
| children | slotted light DOM (`VgMessage` inside `VgThread`, any screen inside `VgPhone`) |

The kit module is loaded with a dynamic `import()` in an effect, not at the top of the file: the kit touches
`HTMLElement` and `CSSStyleSheet` when it loads and would crash a server render (Next.js, Remix). Every wrapper
is `"use client"`.

Tailwind only lays the host element out (`className="h-96 w-full"`). Inside the element, look comes from the
kit's own tokens, not from Tailwind classes. There is no Tailwind theme mapping of the tokens yet.

## Install

Pieces are installed from the built JSON files in `registry/r/`, which have to be served over HTTP.
`https://agent-ux.example` below is a **placeholder**: the registry is local until it is published.
To try it locally, serve the repository root (`npx serve .`, `python3 -m http.server`) and use
`http://localhost:<port>/registry/r/...`, after building with that base (see Build).

```bash
# the signature piece, with everything it needs (core, tokens, motion, brands.js, its modules)
npx shadcn@latest add https://agent-ux.example/registry/r/agent-ux-kinetic-scene.json

# the operator side of one run: plan, approval gate, run controls, timeline with undo
npx shadcn@latest add https://agent-ux.example/registry/r/agent-ux-agent-run-panel.json

# what a customer sees
npx shadcn@latest add https://agent-ux.example/registry/r/agent-ux-client-refund-screen.json
```

Every item depends on `agent-ux-core`, and the built files list it by absolute URL, so the CLI fetches it for you.
Files land under `components/agent-ux/` (wrappers there, the unchanged Web Component source under
`components/agent-ux/kit/`). In a project with a `src/` folder, move that folder or adjust the targets.
`components/agent-ux/ux-env.d.ts` lets the kit's plain JavaScript type-check without `allowJs`; the default Next.js
`tsconfig` include (`**/*.ts`) already picks it up, other setups may need to list it.
Several items install in one command: `npx shadcn@latest add -y <url> <url> ...`.

Then use it:

```tsx
import { VgReceipt } from "@/components/agent-ux/receipt";

<VgReceipt action="Refunded order #4821" target="Camille Durand" tier="costly"
           at={Date.now()} undoUntil={Date.now() + 30 * 60_000}
           onUndo={() => api.undo(id)} />
```

## Theme CSS and brands

The kit is themed with CSS custom properties (`--vg-*`) that inherit through every shadow root. Components never
branch on the brand. Load the tokens once, then optionally a brand:

```css
/* app/globals.css */
@import "../components/agent-ux/kit/tokens/tokens.css";   /* the default look, light and dark */
@import "../components/agent-ux/kit/motion/motion.css";
@import "../components/agent-ux/kit/themes/scoped.css";      /* optional, item agent-ux-themes: data-vg-brand on one element */
```

Put these right after `@import "tailwindcss";`. Under `next dev` (Turbopack), restart the dev server after adding
an `@import`: the running server kept serving the old stylesheet in our test.

Two ways to wear a brand (item `agent-ux-themes` installs the eight packs, `scoped.css` and `brand.js`):

1. **The whole page.** Import one pack, for example `themes/bonk.css`, and set `data-brand="bonk"` on `<html>`
   (`setBrand("bonk")` from `kit/themes/brand.js` does both, remembers the choice and fires `vg-brand-change`).
   Dark mode is `data-theme="dark"` on `<html>`. Without it the kit follows the system setting, while shadcn's own
   dark mode is a `.dark` class: set `data-theme` to `light` or `dark` along with that class, or the two can disagree.
2. **One element.** Import `themes/scoped.css`, then put `data-vg-brand="bonk"` (and optionally
   `data-vg-theme="dark"`) on any element: everything inside it wears that brand. `VgKineticScene` and `VgPhone`
   read the nearest `data-vg-brand` (or the page's `data-brand`), or take a `brand` prop.

Brands: `base` (default), `bonk` (loud, springy, hard shadows), `fern`, `orvelle`, `overprint`, `segfault`, `wobble`, `atlas`, `lapcount`
(all but `base` ship as CSS in `agent-ux-themes`; `base` is the default in `tokens.css`).

## Items

168 items: the core, the brands, 159 wrappers (one per part), 2 blocks and 5 whole libraries. `Events` are the `vg-*` CustomEvents turned into props;
cancelable ones accept `event.preventDefault()`.

<!-- items:start, written by registry/build.mjs -->
| Item | What it is | Events |
|---|---|---|
| `agent-ux-core` | Base class and icons of the Web Components kit, the design tokens and motion CSS, and the React helper every wrapper uses. Install first; every other item depends on it. |  |
| `agent-ux-themes` | The eight brand packs (bonk, fern, orvelle, overprint, segfault, wobble, atlas, lapcount) as token stylesheets, the scoped.css that themes one element through data-vg-brand and data-vg-theme, and brand.js to switch the whole page. |  |
| `agent-ux-kinetic-scene` | Signature piece: a sentence is said, its key words fly to the parts of the app they act on, costly steps halt at a gate, money visibly leaves, a receipt lands, and Undo plays it backward. Reads its brand from the page or from the brand prop. | none |
| `agent-ux-plan` | What the agent intends to do, shown before it does anything: steps with targets and a risk tier each, editable, with three exits (run, do it by hand, edit). | `onDecide` |
| `agent-ux-approval` | One costly action waiting for a yes: tier, arguments (editable), a countdown to expiry, and who enforces the gate server-side. Resolve events are cancelable. | `onResolve` |
| `agent-ux-run-controls` | Pause, resume and stop for a running agent, with a clock, what is waited for, and what stopping does to partial work. | `onPause` `onResume` `onStop` |
| `agent-ux-receipt` | What the agent did, in the user's words, with tier, target, time, and an Undo button that is offered only while undo is still possible (or says why not). | `onUndo` `onOpen` |
| `agent-ux-timeline` | Everything the agent did, grouped by time gaps, with a "While you were away" group, what is waiting for you stated first, search and filter chips. Receipts inside it raise vg-undo. | `onUndo` `onOpen` `onFilter` |
| `agent-ux-presence` | The agent's mark: idle, listening, thinking, speaking, acting, waiting, error, offline. Follows an audio level, shows known progress, announces its state to assistive tech. | none |
| `agent-ux-thread` | The message scroller: follows the bottom only while the reader is there, offers "Jump to latest" with a count, says how many earlier messages are hidden, announces streaming politely. Put VgMessage children inside. | `onFollowChange` `onEarlierChange` |
| `agent-ux-message` | One message: user, agent or system, with streaming/done/stopped/failed states, copy, retry, edit, feedback and reply branches. Children are the rich body; text is the plain source for Copy and Edit. | `onCopy` `onRetry` `onFeedback` `onBranchChange` `onEdit` |
| `agent-ux-prompt-input` | The composer: grows to a limit, "/" and "@" commands, attachments with limits, a queue while the agent is busy, Stop. | `onSubmit` `onQueue` `onStop` `onCommand` `onQueueRemove` `onAttach` `onAttachmentRemove` |
| `agent-ux-phone` | A device frame for client screens, with its own brand and light/dark theme. Children are the screen. Drop the client pieces inside it. | none |
| `agent-ux-assistant-sheet` | The in-site assistant for a customer, text and voice: messages, tappable suggestions, a mic, and the assistant's presence mark. | `onSend` `onMic` |
| `agent-ux-permission-ask` | A plain-language question before an action on the customer's account: what happens, to whom, how much, and whether it can be undone. The caution line is shown, never hidden, when it cannot. | `onApprove` `onDecline` `onChangeRequest` |
| `agent-ux-did-for-you` | The customer's view of what an agent did on their account, grouped by day, each line with an undo while undo is possible. | `onUndo` |
| `agent-ux-customer-receipt` | The confirmation the customer keeps: amount, reference, when the money arrives said honestly, method, undo window, share and save. | `onUndo` `onShare` `onSave` |
| `agent-ux-case-tracker` | Order or case progress updated by the agent: a date in plain words, stations, the latest update and who made it, and a reassurance line. | none |
| `agent-ux-human-handoff` | Ask for a person: who, the expected wait in plain words, what they will already know, and how many messages are kept for them. | `onStay` `onCallback` |
| `agent-ux-agent-fill` | The assistant types into a form in front of the customer; every value says where it came from and stays editable until the customer confirms. | `onConfirm` |
| `agent-ux-not-sure` | The assistant is unsure and says so: what it heard, what it understood, two or three readings to pick from, and a way to reach a person. | `onChoose` `onPerson` |
| `agent-ux-waiting` | A customer-facing wait: the steps being taken in the customer's words, which one is active, and what the customer can do meanwhile. | none |
| `agent-ux-skeleton` | Loading state shaped like the real content (line, text, row, table, box, circle) so nothing jumps when data arrives. A "shape" slot takes your own shape. | none |
| `agent-ux-empty` | Four kinds of empty, each saying why: first use, no results (with removable filters), cleared, no access. Primary and quiet secondary actions. | `onAction` `onSecondary` `onClearFilters` `onRemoveFilter` |
| `agent-ux-error` | An error as a state, not an apology: what happened, what is safe, what was not saved, retry with backoff and a countdown, an alternative route, and a reference for support. | `onRetry` `onAlt` |
| `agent-ux-failure` | A failed agent run as a state: what was done, what was not, what could not be confirmed, and Resume, Retry or Hand off, each a cancelable event. | `onResume` `onRetry` `onHandoff` |
| `agent-ux-agent-run-panel` | One agent run, operator side: plan preview, approval gate, run controls and an activity timeline with undo, wired in the order the user decides things. | via props |
| `agent-ux-client-refund-screen` | What an end customer sees when an agent refunds for them, in a phone frame: a plain-language permission question, then the receipt they keep. | via props |
| `agent-ux-autonomy` | How much the agent may do, set per kind of task rather than by one global switch. | `onChange` |
| `agent-ux-budget` | Time and cost so far against the limit the user set. | `onExtend` `onRunStop` |
| `agent-ux-checkpoint` | A restore point in a run. | `onRestore` |
| `agent-ux-citation` | Numbered marker inside a sentence. | `onToggle` |
| `agent-ux-clarify` | The agent is unsure and asks instead of guessing. | `onAnswer` `onHandoff` |
| `agent-ux-context-meter` | How full the context window is and with what. | `onCompact` |
| `agent-ux-evidence` | What a result rests on, laid out like a lab notebook. | `onChallenge` `onRerun` |
| `agent-ux-handoff` | Passing a task to a person. | `onContext` `onRequest` `onCancel` |
| `agent-ux-queue` | Messages the user sent while the agent was busy. | `onChange` `onSendNow` |
| `agent-ux-rationale` | One short reason, tied to what the user actually said. | none |
| `agent-ux-run-track` | A run drawn as a line with stations, like a railway line diagram. | `onStepSelect` |
| `agent-ux-scope` | What the agent can reach, what it cannot, and what it remembers. | `onMemoryEdit` `onMemoryForget` |
| `agent-ux-source` | One source the agent read. | `onOpen` |
| `agent-ux-steps` | The run as a vertical list in plan order, cut into honest sections. | `onToggle` |
| `agent-ux-subagent` | A delegated sub-agent. | `onToggle` |
| `agent-ux-subagent-group` | Several sub-agents running in parallel under one summary line. | `onToggle` |
| `agent-ux-taskboard` | Who is doing what, outside the transcript. | `onTaskSelect` |
| `agent-ux-tool-call` | One tool call, named in the user's words. | `onToggle` `onCopy` |
| `agent-ux-trust-metrics` | Is the agent earning its autonomy? Five measures as one instrument panel. | `onAutonomyReview` |
| `agent-ux-app-bar` | The top of a client screen: back, the brand’s mark and name, one action. | `onBack` `onAction` |
| `agent-ux-voice-mode` | Full-screen voice: the live transcript, key words turning into actions. | `onMute` `onType` `onEnd` |
| `agent-ux-kinetic-voice` | A spoken request on a phone: the transcript is the screen, key words become actions. | none |
| `agent-ux-act-layer` | Your words fly to what they change, on any page, and can be taken back. | `onStart` `onLand` `onWait` `onEnd` |
| `agent-ux-assistant-panel` | The assistant beside the page, docked or as a column, with its voice and history. | `onClose` `onHistory` `onMic` `onSend` |
| `agent-ux-proposals` | Numbered ideas from the assistant: pick one, the others leave. | `onChoose` `onReopen` |
| `agent-ux-recognised-chips` | What was understood in a sentence, sorted into lists. | `onCancel` `onRemove` |
| `agent-ux-spoken-line` | A sentence, typed or spoken, whose words light up and become actions. | `onChange` `onMic` `onRun` `onDone` `onBack` |
| `agent-ux-touched` | Shows which field the assistant filled, what was there before, and puts it back. | `onBack` |
| `agent-ux-attachment` | A file as a chip. | `onRemove` |
| `agent-ux-code-block` | Code with a language label, copy, optional line numbers and a wrap toggle. | `onCopy` |
| `agent-ux-markdown` | Markdown that can be read while it is still being written. | `onCiteOpen` `onCopy` |
| `agent-ux-reasoning` | “Thought for 12 s”, collapsible. | `onToggle` |
| `agent-ux-suggestions` | Starter prompts or follow-ups, as a plain list of buttons. | `onSuggest` |
| `agent-ux-choice` | Pick one option (radio) or several (checkbox) from a short list an agent offered. | `onChange` |
| `agent-ux-data-table` | A compact table for what an agent found. | `onSort` `onSelect` |
| `agent-ux-form` | A short form an agent asked for, built from a list of fields. | `onInvalid` `onSubmit` |
| `agent-ux-host-card` | The frame for a card shown inside someone else’s assistant. | `onViolation` `onAction` |
| `agent-ux-run-debug` | A plain, complete view of a run state, for docs pages and debugging. | `onCommand` |
| `agent-ux-run-inspector` | A run event by event, with time travel: a developer view of the run store. | `onInspect` |
| `agent-ux-surface` | Draws UI an agent describes, with this kit’s own parts. | `onInvalid` `onSubmit` |
| `agent-ux-artifact` | The frame around one thing the agent produced, beside the conversation. | `onFlush` `onEdited` `onAction` `onVersion` `onExpand` |
| `agent-ux-canvas-layout` | Conversation on one side, the work on the other, a separator you can move. | `onSplitChange` `onPaneChange` |
| `agent-ux-checklist-artifact` | A task list the agent keeps up to date and the person can correct. | `onChange` `onSeen` |
| `agent-ux-diff` | Two texts, what changed between them, and a decision per change. | `onAccept` `onReject` `onChange` |
| `agent-ux-email-draft` | An email to approve before it goes: the classic costly artifact. | `onChange` `onSend` |
| `agent-ux-inline-ask` | Select text inside the slotted content and ask the agent about exactly that. | `onAsk` `onAccept` `onReject` `onCancel` |
| `agent-ux-record-diff` | Before and after of a structured record (a CRM contact, an order, a ticket). | `onAccept` `onRevert` `onChange` |
| `agent-ux-suggest-doc` | A document with the agent's proposed edits shown in place, like tracked changes. | `onChange` `onSuggestionResolve` |
| `agent-ux-version-history` | The versions of one artifact as a line with stations. | `onCompare` `onSelect` `onRestore` `onChange` |
| `agent-ux-audit-log` | The append-only record of consequential actions. | `onFilter` `onOpen` `onExport` |
| `agent-ux-autonomy-ledger` | The audit trail of trust. | `onSelect` |
| `agent-ux-compare` | Two outputs for the same case, side by side, differences marked. | `onVerdict` |
| `agent-ux-cost-chart` | Spend over time as stacked bars, against a budget. | `onView` `onBucket` |
| `agent-ux-eval-scorecard` | The result of an eval suite for one agent version. | `onCell` `onCompare` |
| `agent-ux-feedback-inbox` | What people said about the agent's work, as a triage list. | `onOpen` `onToEval` |
| `agent-ux-latency-chart` | How long things take. | none |
| `agent-ux-run-table` | The past runs of an agent as a dense, sortable list. | `onFilter` `onSelect` |
| `agent-ux-tool-health` | One row per tool. | none |
| `agent-ux-trace` | One run, dissected. | `onSpanSelect` |
| `agent-ux-activity` | What the agent is doing right now, in the user's words, instead of "Thinking…". | `onStop` |
| `agent-ux-agent-badge` | The agent's identity wherever it works. | `onToggle` |
| `agent-ux-status` | A small status indicator for an agent or a connection. | none |
| `agent-ux-voice-bar` | The control strip of a voice session. | `onMute` `onEnd` `onType` `onRetry` |
| `agent-ux-waveform` | The recent history of a voice level, as bars or as a trace. | `onLevel` |
| `agent-ux-button` | Every weight of labelled button, with busy and soon as real states. | none |
| `agent-ux-count` | A number on a badge that rolls, grows and leaves. | none |
| `agent-ux-danger-button` | The whole flow in one place: button, confirmation, done. | `onConfirm` `onCancel` |
| `agent-ux-dot` | The smallest marks: a day, an ear, a thought. | none |
| `agent-ux-filter-pills` | Small pills that narrow a list, several at once or one at a time. | `onChange` |
| `agent-ux-icon-button` | An icon alone in 44 px, with a badge that rolls and a bell that answers. | none |
| `agent-ux-initials` | An account as two letters. | none |
| `agent-ux-list` | Numbered steps or points in the shape of the brand. | none |
| `agent-ux-mic-button` | The wide button that listens, with a halo and five bars. | `onChange` |
| `agent-ux-more-menu` | The … button and the secondary actions behind it. | `onSelect` |
| `agent-ux-radio-group` | One of several, with a point that travels to the new choice. | `onChange` |
| `agent-ux-rating` | Five numbered steps, the chosen one solid. | `onChange` |
| `agent-ux-row-actions` | Move up, move down, remove, and the row really moves. | `onMove` `onRemove` |
| `agent-ux-segmented` | Joined choices with one marker that glides between them. | `onChange` |
| `agent-ux-stepper` | How many: minus, a number that rolls, plus. | `onChange` |
| `agent-ux-tab-bar` | The places of an app, with icons drawn as you enter. | `onChange` |
| `agent-ux-toggle-button` | A button that stays down: follow, remind, favourite. | `onChange` |
| `agent-ux-autocomplete` | A few letters, then the arrows; new words can be suggested. | `onFieldInput` `onSuggestNew` `onPick` `onFieldChange` |
| `agent-ux-checkbox` | Swept in, ticked, settled the way the brand settles. | `onFieldChange` |
| `agent-ux-code-field` | Six cells, one paste, and a new code when it runs out. | `onInput` `onComplete` `onResend` |
| `agent-ux-date-field` | Type a day the way you say it, or pick it in the month. | `onChange` |
| `agent-ux-file-field` | Drop files, watch each one arrive, see why one is refused. | `onAdd` `onRetry` `onRemove` |
| `agent-ux-search-field` | A magnifier, and a key that brings you here from anywhere. | `onInput` `onSearch` |
| `agent-ux-select` | One out of many, in a list the brand draws. | `onFieldChange` |
| `agent-ux-tag-input` | Words become chips; heard ones fly in, removed ones shrink. | `onChange` |
| `agent-ux-text-field` | A text, an email, a number or a note, checked on leaving. | `onInput` `onChange` |
| `agent-ux-check-list` | A list by sections where every tick is drawn, struck and counted. | `onGroupToggle` `onCheck` `onClear` |
| `agent-ux-chevron-steps` | Where a thing stands: done, now, to come. | `onPick` |
| `agent-ux-content-card` | A picture, a name, two facts and a heart. | `onOpen` `onLike` |
| `agent-ux-cover` | A pile that fans out a little under the pointer. | `onOpen` |
| `agent-ux-disclosure` | A line with a triangle that opens on more. | `onToggle` |
| `agent-ux-figure` | A small label over a large value, alone or in a row. | none |
| `agent-ux-mark-text` | A marker, a strike or a halo drawn along the words. | none |
| `agent-ux-nav-list` | Rows that lead somewhere, with a chevron that steps forward. | `onPick` `onAction` |
| `agent-ux-page-title` | A very large title whose key words rise into place. | none |
| `agent-ux-rule` | A line that means something: a total, a pause, a remark. | none |
| `agent-ux-table` | Figures lined up on the right, blocks on a phone. | none |
| `agent-ux-tag` | Six kinds of label, told apart by shape as well as colour. | `onRemove` |
| `agent-ux-terms` | Names and values: an order, a parcel, a data sheet. | none |
| `agent-ux-week` | Seven days as dots that fill, or day by day with what is planned. | `onDayPick` `onDayEdit` |
| `agent-ux-busy-region` | What was there stays readable while it is being updated. | none |
| `agent-ux-command-palette` | Press slash, type two letters, press Enter. | `onQuery` `onMore` `onSelect` `onClose` `onOpen` |
| `agent-ux-dialog` | A window over the page, for work that needs it to wait. | `onClose` `onOpen` |
| `agent-ux-drawer` | A panel from any edge, that can be thrown back with a finger. | `onClose` `onOpen` |
| `agent-ux-edit-panel` | Change one thing right under its row. | `onSave` `onCancel` |
| `agent-ux-footer` | The end of a page: name, links, legal line. | none |
| `agent-ux-level-meter` | Five bars that say I hear you. | none |
| `agent-ux-menu` | A button and the short list of things it can do. | `onSelect` `onOpen` `onClose` |
| `agent-ux-notice` | A sentence beside the thing it is about: saved, refused, careful. | `onAction` `onDismiss` |
| `agent-ux-page` | How a page comes in and leaves: band, title, then its blocks one after the other. | `onArrived` `onDeparted` |
| `agent-ux-popover` | A small panel hung from a button, for a detail on demand. | `onOpen` `onClose` |
| `agent-ux-side-rail` | The sections of a product, folding away to their icons. | `onNavigate` `onFold` |
| `agent-ux-timer` | Minutes going by, and a bell only if you asked for one. | `onDone` `onStart` `onPause` `onStop` |
| `agent-ux-top-bar` | Product, section, search, new, alerts and account, at the top of every page. | `onCreate` `onAccount` `onSearch` `onAlerts` `onHome` |
| `agent-ux-undo-bar` | Ten seconds to take it back, with a line that waits for you. | `onExpire` `onUndo` |
| `agent-ux-verdict` | One big figure and what to think of it. | none |
| `agent-ux-async` | One region, every state it can be in. | `onSettled` `onState` |
| `agent-ux-banner` | A condition that affects the whole page. | `onOffline` `onOnline` `onExpired` `onAction` `onStay` `onSignin` `onDismiss` |
| `agent-ux-confirm` | For the few actions that cannot be undone. | `onConfirm` `onCancel` |
| `agent-ux-inline-edit` | Edit one field in place with honest save feedback. | `onDiscard` `onSave` `onSaved` `onSaveFailed` |
| `agent-ux-progress` | How far along a process is, in words and numbers, never a lone spinner. | none |
| `agent-ux-state-switcher` | A development aid. | `onForceState` |
| `agent-ux-toaster` | Feedback that does not block: “Deleted. Undo” instead of “Are you sure?”. | none |
| `agent-ux-collapse` | Animated disclosure of content whose height is not known. | `onToggle` |
| `agent-ux-motion-lab` | A review tool for docs and development. | `onCurveChange` |
| `agent-ux-number` | A number that changes in front of the user. | none |
| `agent-ux-presence-list` | Enter, exit and reorder for any list of elements (receipts, toasts, steps). | `onExited` |
| `agent-ux-reveal` | A one-time enter for content that scrolls into view. | `onReveal` |
| `agent-ux-stream-text` | Text that arrives in pieces. | `onSettled` |
| `agent-ux-swap` | One small piece of UI that changes state in place. | none |
| `agent-ux-brand-switcher` | Choose the brand the page wears. | `onChange` |
| `agent-ux-act` | The act library whole: act() and trace(), the gestures they are drawn with, and the wrappers of its parts. |  |
| `agent-ux-controls` | The controls library whole: everything a finger presses, with its index.js and the wrappers of its parts. |  |
| `agent-ux-inputs` | The inputs library whole: the fields a person or an assistant fills, with its index.js and the wrappers of its parts. |  |
| `agent-ux-data` | The data library whole: content laid out to be read at a glance, with its index.js and the wrappers of its parts. |  |
| `agent-ux-layers` | The layers library whole: the frame of a product and what opens over it, with its index.js and the wrappers of its parts. |  |
<!-- items:end -->

Some parts also have methods (`show()` on `vg-confirm`, `append()` on `vg-markdown`, `attach()` on `vg-waveform`). Reach them
through `ref`. Every wrapper exports its element's type, `Vg…Element`, with those methods:

```tsx
import { VgConfirm, type VgConfirmElement } from "@/components/agent-ux/confirm";

const confirm = useRef<VgConfirmElement>(null);
<VgConfirm ref={confirm} heading="Delete 3 drafts?" />
<button onClick={() => confirm.current?.show()}>Delete</button>
```

A method is listed when the kit documents it (a doc comment in the source, or the library README); the others are internal.
The element's module loads after the first render: call methods from an event, or after `customElements.whenDefined(tag)`.

> Checked in the app on 2026-12-22 for the dialog (`show`, `close`, `requestClose`); the others were type-checked only.

`toast()` and `createRunStore()` are
functions of the kit modules; import them on the client, for example
`const { toast } = await import("@/components/agent-ux/kit/states/toaster.js")`.

## A whole library at once

`agent-ux-act`, `agent-ux-controls`, `agent-ux-inputs`, `agent-ux-data` and `agent-ux-layers` install every part of that library, plus
its `index.js`. The act one is also how you get the functions: `const { act, trace } = await import("@/components/agent-ux/kit/act/index.js")`
on the client.

Two props are not spelled as on the element:

- `vg-cover` has a prop named `key`, which React keeps for itself: write `cover-key="..."`.
- `vg-tag-input` has a method `remove(words)` that replaces the DOM's `element.remove()`: calling it with nothing does nothing.

## Where the wrappers come from

24 wrappers are hand-written (the first ones). The other 135 are written by `registry/generate.mjs` and say so on their
third line. It reads each element's `static props` with their comments, its `emit()` calls, its documented methods and the events table of its
library README. What those cannot say is in `registry/overrides.mjs`. A field it cannot type stops the build.
A new part gets its wrapper and item by running the build. To take one over by hand, delete the "Generated by" line.

## Build

The build writes the generated wrappers, their entries in `registry.json` (the core, the brands, the blocks and the
hand-written items keep their own text there) and the table above. `r/*.json` is what `shadcn add` reads: the same items with every file's
content inlined and dependencies as absolute URLs. Do not edit `r/` by hand.
Run it after changing anything in the kit, then `node docs/build.mjs`.

```bash
node registry/build.mjs                    # write everything
node registry/build.mjs --check            # exit 1 if anything is stale
REGISTRY_BASE=http://localhost:3000/registry/r node registry/build.mjs   # dependencies point at your host
node --test tests/                         # includes tests/registry.test.mjs
```

The committed `r/` is built with the placeholder base `https://agent-ux.example/registry/r`, and the test compares
against that base. Rebuild with your own base for serving, and with the default one before committing.

## Safety note for agent UIs

`VgApproval`, `VgPermissionAsk` and `VgPlan` report what the user decided; they do not enforce it. A costly action
must be refused by the server unless it holds a valid approval for exactly those arguments. The `onResolve`,
`onApprove` and `onDecide` handlers are where you send that approval.
