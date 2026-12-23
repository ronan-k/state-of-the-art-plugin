# Conventions (the contract every library follows)

This kit is a set of dependency-free Web Component libraries for interfaces where an AI agent **acts**.
No build step, no npm install, no CDN, no web fonts: every file is an ES module a browser loads as is.

Read these three files before writing anything; they are the reference implementation:
`core/element.js` (base class and helpers), `core/icons.js`, `agent/receipt.js` (exemplar component),
and `docs/examples/README.md` (how a part's docs examples are written). `tokens/tokens.css` is the only source of values.

## Layout and ownership

```
core/        base class, icons            READ-ONLY for library authors
tokens/      tokens.css                   READ-ONLY
docs/        the docs site, built by docs/build.mjs   you add docs/examples/<tag>.html only
<lib>/       your components              yours alone
<lib>/index.js      imports every component of the library (side-effect registration) and re-exports classes
<lib>/README.md     one table per component: props, events, slots, keyboard
tests/<lib>.test.mjs   node:test for the pure logic (parsers, reducers, formatters). No DOM in tests.
```

Touch only your own folder, your docs page and your test file. If the core lacks something, put a
helper in `<lib>/_util.js` and say so in your report; do not edit `core/`, `tokens/` or `docs/docs.*`.

## Component rules

1. `class VgX extends VgElement`, registered with `define('vg-x', VgX)`. One component per file, kebab-case file name.
2. **Props** in `static props`. Primitives come from attributes; `Object`/`Array` props accept a JS property or a JSON attribute. Document each prop with a one-line JSDoc comment like the exemplar.
3. **Render** returns `html\`…\``. Every interpolation is escaped; never use `raw()` on anything that came from a model, a user or a tool. Events inside the template use `data-click="method"` (also input, change, keydown, submit, focusout, toggle).
4. **Events out**: `this.emit('vg-…', detail)`, names prefixed `vg-`, bubbling and composed. An event that announces a change the host may refuse is `cancelable`; the component applies the change only if `emit()` returned true (see `undo()` in the exemplar).
5. **Values**: tokens only. No hex colour, px font size, duration or easing literal in a component except layout dimensions (widths, grid tracks, icon sizes). Works in light and dark with no extra code because tokens switch.
6. **Shared classes** from the base stylesheet: `.btn .btn-primary .btn-danger .btn-ghost .btn-sm .btn-icon`, `.field`, `.tier[data-tier]`, `.caps .mono .num .muted .faint .row .grow .truncate .sr-only`. Use them instead of redefining buttons.
7. **Icons**: `icon(name, size)` from `core/icons.js`. Never emoji, never an icon font. If you need a new glyph, draw it in your own `_icons.js` in the same style (16 grid, 1.5 stroke, currentColor).
8. **Container queries**, not media queries, for a component's own responsiveness (`:host { container-type: inline-size }`). Every component must hold at 320px wide.
9. **Content extremes**: long labels wrap or truncate with a title; zero items shows an empty line, never a blank box; 200 items stays usable.
10. **Locale** for numbers, money and dates that follow the page: the part's own `locale` prop if it has one, else `kitLocale()` from core (`<html data-vg-locale>`, else `<html lang>`). Never read `document.documentElement.lang` directly. (genui's ledger amounts are pinned to `fr-FR` on purpose, see `genui/_util.js`.)

## Accessibility (non-negotiable)

- Real elements: `<button>`, `<a href>`, `<input>` with a label. No clickable `<div>`.
- Every interactive part reachable and operable by keyboard; composite widgets follow the WAI-ARIA pattern (roving tabindex for radio groups, tabs, listboxes; Escape closes; focus returns to the opener).
- Focus is always visible (the base stylesheet provides `:focus-visible`); never `outline: none` without a replacement.
- Status changes are spoken with `announce()` or a live region; streaming text is **not** in an assertive live region.
- Colour is never the only signal: a tier or status always has a text label or icon too.
- Hit targets at least 24×24 px; text contrast at least 4.5:1 (tokens already comply, don't dim them with opacity).
- Dialog-like parts: `role="dialog"`, labelled, focus trapped with `trapFocus()`, Escape closes.

## Motion

- Enter with `--vg-ease-out`, never ease-in. Durations from tokens (`--vg-dur-1/2/3`); nothing above 320ms for UI feedback.
- Animate `transform` and `opacity` only. No layout properties, except `grid-template-rows: 0fr → 1fr` for collapses.
- Reduced motion is handled by tokens (durations become 0) and by the base stylesheet; a looping animation must also stop or become a static state under `prefers-reduced-motion`.
- No decoration: no glow, no gradient text, no animated border, no bouncing. Motion exists to show a state change.

## Voice

Interface text is plain and specific, in English, sentence case. Name the real target ("Email 3 people: Ana, Bo, Cy"),
not the intent ("Send communications"). No exclamation marks, no "Oops", no "AI-powered". A tool call is named in the
user's words ("Searching your calendar"), with the raw name one click away.

## Shared data shapes

Libraries exchange these plain objects. Keep the field names.

```js
// Risk tier of an action: decides the UI it gets.
// 'read'   read only            -> visible step, sources
// 'write'  reversible write     -> receipt with Undo
// 'costly' costly/irreversible  -> plan approved before it runs, then a receipt
Tier = 'read' | 'write' | 'costly'

Step = {
  id, label,                 // "Search order history" (user's words)
  tool,                      // raw tool name: "orders.search"
  tier,                      // Tier
  status,                    // 'pending' | 'running' | 'done' | 'failed' | 'skipped' | 'waiting' (waiting = needs approval)
  targets?,                  // ["Camille Durand", "order #4821"]: the real things touched
  args?, result?,            // objects shown in details
  reason?,                   // "because you asked for X"
  startedAt?, durationMs?, error?
}

Plan = { id, goal, steps: Step[], estimate?: { ms, cost, currency } }

Approval = {
  id, title, tier, tool,
  args,                      // editable object
  fields?,                   // [{ name, label, type: 'text'|'number'|'textarea'|'select', options? }] which args the user may edit
  expiresAt,                 // ms
  status                     // 'pending' | 'approved' | 'edited' | 'cancelled' | 'expired'
}

Receipt = { id, action, target, tier, status, at, agent, href?, undoUntil?, noUndoReason?, stepId? }
          // status: 'done' | 'running' | 'undone' | 'failed'

Source = { id, title, url?, kind: 'doc'|'web'|'record'|'file'|'tool', snippet?, retrievedAt? }

Message = { id, role: 'user'|'agent'|'system', text, status: 'streaming'|'done'|'failed'|'stopped', at, sources?: Source[] }
```

## Run events (AG-UI-shaped stream; implemented in `genui/`)

Every event is `{ type, runId, ts, ...payload }`. The store reduces them into one state object; components never
parse events themselves, they receive props from that state.

```
run.started        { goal, autonomy }
plan.proposed      { plan }                       // run waits for plan.decided when autonomy requires it
plan.decided       { planId, decision: 'go'|'edit'|'manual', plan? }
step.started       { stepId }                     step.finished { stepId, status, result?, durationMs?, error? }
approval.requested { approval }                   approval.resolved { id, decision: 'approve'|'edit'|'cancel'|'expired', args? }
text.delta         { messageId, delta }           text.done { messageId }
receipt.created    { receipt }                    receipt.updated { id, patch }
question.asked     { question: { id, prompt, options: [{ id, label, detail? }], allowOther? } }
question.answered  { id, optionId?, text? }
budget.updated     { spent: { ms, cost }, limit: { ms, cost }, currency }
surface.shown      { surface }                    // a declarative UI description (A2UI-shaped) rendered by <vg-surface>
run.paused | run.resumed | run.stopped { reason, partial } | run.finished { summary } | run.failed { error, done, notDone }
```

## Docs examples (`docs/examples/<tag>.html`)

Each part has one file of `<vg-example>` blocks; `docs/examples/README.md` gives the attributes and rules, and
`node docs/build.mjs` turns them into the gallery (`docs/index.html`) and the part page (`docs/c.html?c=<tag>`).
Each example shows the component in a real state (not one happy path): empty, loading or running, long content, failed,
and is **interactive** (wire events with a small `<script type="module">` inside the example so buttons do something).
Use realistic content from one scenario: a support team's refund desk (orders, customers, tickets, emails). No lorem ipsum.

## Verify before you report

```
node --test tests/<lib>.test.mjs
node docs/build.mjs
node tools/cap.mjs "docs/c.html?c=<tag>" shots/<tag>-light.png --h 3000 --full
node tools/cap.mjs "docs/c.html?c=<tag>" shots/<tag>-dark.png --h 3000 --full --dark
node tools/cap.mjs "docs/c.html?c=<tag>" shots/<tag>-phone.png --w 390 --h 3000 --full
```

The script prints console errors and saves a screenshot: open the PNGs with the Read tool and look at them. Fix what looks
broken, misaligned, cramped, or like a default AI-built page (three equal cards in a row, pill badges everywhere, centered
everything). The dev server is already running on port 4173; do not start another and do not use the shared browser pane.
Tall pages: `--full` captures everything.

Your report lists: components built (tag names), what you verified and how, and what is **not** done or not verified.

## Anatomy tokens

A framed surface reads how it is built, not only its colours, so a brand can change its silhouette:
`background: var(--vg-frame-image, none), var(--vg-frame-bg, var(--vg-surface)); border: var(--vg-frame-border, var(--vg-border)); border-radius: var(--vg-frame-radius, var(--vg-radius)); box-shadow: var(--vg-frame-shadow, none);`
Header strips, tier marks, label and value rows, footers and button rows have their own tokens (`--vg-head-*`, `--vg-mark-*`,
`--vg-kv-*`, `--vg-foot-*`, `--vg-action*`). They are listed with their defaults in `tokens/tokens.css`; the defaults draw the plain card.
Voice mode is composed the same way with `--vg-voice-*`.
