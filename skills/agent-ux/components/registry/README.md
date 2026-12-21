# Registry (React + Tailwind, shadcn format)

The kit is dependency-free Web Components (`vg-` prefix). This folder distributes the signature
and agent-UX pieces to React projects, and to coding agents that install through `npx shadcn add`,
as a registry in the shadcn format.

> **Tested once, in one stack.** On 2026-12-21 every item was installed with `npx shadcn@4.24.1 add` from a
> local server into a fresh Next.js 16.5.3 app (React 19.3.1, TypeScript 5, Tailwind 4.3, App Router,
> Turbopack, `shadcn init -d`). A page rendering all 24 wrappers and both blocks passed `tsc --noEmit`
> (with `allowJs` on and off), `next build`, and loaded in headless Chrome under `next dev` and `next start`:
> every element upgraded and rendered, no console, hydration or network errors, events reached the
> `onXxx` props (also through the blocks), booleans and numbers toggled after upgrade, `data-vg-brand`
> themed a phone through `scoped.css`.
> Still **untested**: React 18, Remix, Vite, a `src/` layout, a published host, and anything beyond that one page.
> The source comments in the wrappers still say UNTESTED (`tests/registry.test.mjs` pins that wording).
> What `node --test tests/` checks: the registry JSON, that every file exists, that the generated `r/*.json`
> matches its sources, that each wrapper names a real element, event and prop of the kit, and that each item
> ships the whole import closure of its files. The Web Components themselves are tested (see the rest of `tests/`).

## What a wrapper does

React 19 supports custom elements natively, but not comfortably: objects become `[object Object]` before
the element is defined, and `vg-*` event names cannot be subscribed to with `onXxx`. So every wrapper is
a few lines around one helper (`ux-react.tsx`):

| You write | The element gets |
|---|---|
| strings, numbers, booleans: `<VgReceipt tier="costly" />` | attributes in kebab-case (`undo-until`), so the first paint and server output are right; once the element is defined, React 19 sets single-word names (`busy`, `at`) as typed properties itself |
| objects, arrays, booleans that default to true: `plan={plan}` | DOM properties, set after every render when the value changed |
| `onUndo={(e) => ...}` | a listener for `vg-undo`; `e.detail` is typed; cancelable events accept `e.preventDefault()` |
| `className`, `style`, `id`, `slot`, `aria-*`, `data-*`, `ref` | passed through to the host element (Tailwind classes position and size it) |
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

Two ways to wear a brand (item `agent-ux-themes` installs the five packs, `scoped.css` and `brand.js`):

1. **The whole page.** Import one pack, for example `themes/bonk.css`, and set `data-brand="bonk"` on `<html>`
   (`setBrand("bonk")` from `kit/themes/brand.js` does both, remembers the choice and fires `vg-brand-change`).
   Dark mode is `data-theme="dark"` on `<html>`.
2. **One element.** Import `themes/scoped.css`, then put `data-vg-brand="bonk"` (and optionally
   `data-vg-theme="dark"`) on any element: everything inside it wears that brand. `VgKineticScene` and `VgPhone`
   read the nearest `data-vg-brand` (or the page's `data-brand`), or take a `brand` prop.

Brands: `base` (default), `bonk` (loud, springy, hard shadows), `fern`, `orvelle`, `overprint`, `segfault`, `wobble`, `atlas`
(the last five ship as CSS in `agent-ux-themes`; `base` is the default in `tokens.css`).

## Items

28 items: the core, the brands, 24 wrappers and 2 blocks. `Events` are the `vg-*` CustomEvents turned into props;
cancelable ones accept `event.preventDefault()`.

| Item | What it is | Events |
|---|---|---|
| `agent-ux-core` | Base class, icons, tokens, motion CSS and the React helper. Everything depends on it. | |
| `agent-ux-themes` | The seven brand packs, `scoped.css`, `brand.js`. | |
| `agent-ux-kinetic-scene` | Signature: words fly to what they act on, a gate for costly steps, money leaves, receipt, undo played backward. Props `brand`, `mood`, `usecase`, `paused`, `once`. | none |
| `agent-ux-plan` | Plan preview: steps, targets, risk tier each, three exits. | `onDecide` |
| `agent-ux-approval` | Approval gate for one costly action: editable arguments, expiry countdown. | `onResolve` |
| `agent-ux-run-controls` | Pause, resume, stop, clock, what the run waits for. | `onPause` `onResume` `onStop` |
| `agent-ux-receipt` | What was done, with tier and an Undo that exists only while it can. | `onUndo` `onOpen` |
| `agent-ux-timeline` | Activity timeline: groups, "While you were away", pending first, filters. | `onUndo` `onFilter` |
| `agent-ux-presence` | Presence orb: idle, listening, thinking, speaking, acting, waiting, error, offline. | none |
| `agent-ux-thread` | Chat scroller: follows the bottom only while you are there, "Jump to latest". | `onFollowChange` `onEarlierChange` |
| `agent-ux-message` | One chat message: streaming, copy, retry, edit, feedback, branches. | `onCopy` `onRetry` `onFeedback` `onBranchChange` `onEdit` |
| `agent-ux-prompt-input` | Composer: commands, attachments, queue while busy, Stop. | `onSubmit` `onQueue` `onStop` `onCommand` `onQueueRemove` `onAttach` `onAttachmentRemove` |
| `agent-ux-phone` | Phone frame for client screens, with its own brand and theme. | none |
| `agent-ux-assistant-sheet` | The in-site assistant for a customer, text and voice. | `onSend` `onMic` |
| `agent-ux-permission-ask` | Plain-language permission question before an action on the customer's account. | `onApprove` `onDecline` `onChangeRequest` |
| `agent-ux-did-for-you` | What the assistant did on the customer's account, with undo. | `onUndo` |
| `agent-ux-customer-receipt` | The confirmation the customer keeps: reference, honest arrival time, undo, share, save. | `onUndo` `onShare` `onSave` |
| `agent-ux-case-tracker` | Order or case tracker updated by the agent. | none |
| `agent-ux-human-handoff` | Ask for a person: wait, what they will already know. | `onStay` `onCallback` |
| `agent-ux-agent-fill` | The assistant fills a form in front of the customer; every value editable and sourced. | `onConfirm` |
| `agent-ux-not-sure` | The assistant is unsure: what it heard, two or three readings, a person. | `onChoose` `onPerson` |
| `agent-ux-waiting` | Customer-facing wait: steps in plain words, what to do meanwhile. | none |
| `agent-ux-skeleton` | Loading state shaped like the content. | none |
| `agent-ux-empty` | Empty state with a reason: first use, no results, cleared, no access. | `onAction` `onSecondary` `onClearFilters` `onRemoveFilter` |
| `agent-ux-error` | Error as a state: what is safe, what was not saved, retry with backoff. | `onRetry` `onAlt` |
| `agent-ux-failure` | A failed agent run: done, not done, not confirmed; resume, retry, hand off. | `onResume` `onRetry` `onHandoff` |
| `agent-ux-agent-run-panel` | Block: plan, approval, run controls and timeline wired together (operator side). | via props |
| `agent-ux-client-refund-screen` | Block: permission question then receipt, in a phone frame (customer side). | via props |

The kit has 96 parts in all (see `docs/`); the other ones are used as Web Components for now.
To wrap another one, copy a wrapper, change the tag, the module path and the typed props
(its `static props` and `emit()` calls are the source of truth), then add it to `registry.json` and the table above.

## Build

`registry.json` is the source of truth. `r/*.json` is what `shadcn add` reads: the same items with every file's
content inlined and dependencies as absolute URLs. Do not edit `r/` by hand.

```bash
node registry/build.mjs                    # write registry/r/*.json
node registry/build.mjs --check            # exit 1 if registry/r is stale
REGISTRY_BASE=http://localhost:3000/registry/r node registry/build.mjs   # dependencies point at your host
node --test tests/                         # includes tests/registry.test.mjs
```

The committed `r/` is built with the placeholder base `https://agent-ux.example/registry/r`, and the test compares
against that base. Rebuild with your own base for serving, and with the default one before committing.

## Safety note for agent UIs

`VgApproval`, `VgPermissionAsk` and `VgPlan` report what the user decided; they do not enforce it. A costly action
must be refused by the server unless it holds a valid approval for exactly those arguments. The `onResolve`,
`onApprove` and `onDecide` handlers are where you send that approval.
