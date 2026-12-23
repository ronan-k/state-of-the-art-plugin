# Client

What an end customer sees on a phone when an AI agent acts for them. Mobile first, big type, one clear
thing per screen. Same rules as the operator kit: nothing costly without a yes, every action leaves a
receipt, undo where possible, the assistant says when it is not sure.

```html
<link rel="stylesheet" href="tokens/tokens.css">
<link rel="stylesheet" href="motion/motion.css">
<link rel="stylesheet" href="themes/scoped.css">
<script type="module" src="client/index.js"></script>
<vg-phone brand="bonk" theme="light" time="02:15">
  <vg-permission-ask heading="Refund your Chili Puffs?" amount="8" what="…" to="…" undo="…"></vg-permission-ask>
</vg-phone>
```

Files: one component per file; `_logic.js` (pure, tested in `tests/client.test.mjs`), `_styles.js` (shared
client look: body at `--vg-text-lg`, titles at `--vg-text-2xl`, 52 px touch targets), `_icons.js` (extra
glyphs), `screens.js` (compositions for the site), `gallery.html` (showcase). Shared helpers the core lacked
live here, not in `core/`.

## `screens.js` (contract for the portfolio site)

`export const screens = [{ id, title, caption, brand, theme, time, component, render(container) }]`, 11 screens.
`render(container)` replaces the container's children (pass the `<vg-phone>`), starts its live demo, and returns
`{ stop() }`. Set `phone.brand`, `phone.theme` and `phone.time` from the screen first.

## `<vg-phone>`

| Prop | Type | Default | |
|---|---|---|---|
| `brand` | String | `base` | Set as `data-vg-brand` on the element: slotted content wears that brand |
| `theme` | String | `light` | `light` or `dark`, set as `data-vg-theme` |
| `scale` | Number | `1` | Size factor (CSS `zoom`), 0.8 to 0.9 on a desktop stage |
| `time` | String | now | Status bar clock |
| `label` | String | `Phone screen` | Accessible name of the device |

Slot: the screen (fills 390 x 790 under the status bar). No events. Not focusable itself.

## `<vg-app-bar>`

| Prop | Type | | Events |
|---|---|---|---|
| `brand` | String | Mark and name from `themes/brand.js`; without it, the brand of the nearest `[data-vg-brand]` (the phone it sits in), else base | `vg-back`, `vg-action { label }` |
| `heading` | String | Page title instead of the brand name | |
| `back` | Boolean | Show a back button | |
| `action` | String | Label of the right-hand button | |

## `<vg-assistant-sheet>`

| Prop | Type | Default | |
|---|---|---|---|
| `heading` | String | `Assistant` | Name on the sheet |
| `messages` | Array | `[]` | `[{ role: 'user'|'agent', text }]` |
| `suggestions` | Array | `[]` | Tappable replies |
| `placeholder` | String | `Message` | |
| `state` | String | `idle` | `idle`, `listening`, `thinking` (shows a typing bubble) |

Events: `vg-send { text, source }` (cancelable; the message is appended unless prevented), `vg-mic { listening }`
(cancelable). Method: `say(role, text)`.

Keyboard: Enter sends; chips and buttons are real buttons.

## `<vg-permission-ask>`

| Prop | Type | Default | |
|---|---|---|---|
| `heading` | String | | The question |
| `amount`, `currency` | Number, String | `NaN`, `EUR` | Shown big when set |
| `what`, `to`, `undo` | String | | What happens, who it goes to, whether it can be taken back |
| `final` | Boolean | `false` | The undo line becomes a caution (lock icon) |
| `reason` | String | | Why the assistant is asking |
| `approveLabel` | String | `Yes, do it` | |
| `status` | String | `pending` | `pending`, `approved`, `declined` |

Events: `vg-approve`, `vg-decline` (cancelable), `vg-change`. Three stacked buttons: Approve, Change something, Not now.

## `<vg-agent-fill>`

| Prop | Type | Default | |
|---|---|---|---|
| `heading`, `lede` | String | | |
| `fields` | Array | `[]` | `[{ name, label, value, source?, type?: 'text'|'textarea' }]`; `source` says where the value came from |
| `confirmLabel` | String | `Looks right` | |
| `speed` | Number | `34` | ms per typed character while playing |
| `autoplay` | Boolean | `false` | |

Method `play()`: fills field by field under a moving highlight with a caret; returns a promise. Without `play()`,
or with reduced motion, the form is shown filled and still. Every field stays a real, editable input.
Getter `values`. Event: `vg-confirm { values }` (cancelable).

## `<vg-did-for-you>`

| Prop | Type | | 
|---|---|---|
| `heading` | String | |
| `items` | Array | `[{ id, at, text, detail?, amount?, currency?, icon?, tone?, href?, undoUntil?, noUndoReason?, status? }]` |
| `now` | Number | Fixed clock for demos (0 = real time) |

Grouped by day (Today, Yesterday, then dates). Event: `vg-undo { id, item }` (cancelable; the row is struck through).
Empty list shows a sentence, not a blank box.

## `<vg-case-tracker>`

| Prop | Type | Default | |
|---|---|---|---|
| `heading`, `reference` | String | | |
| `eta`, `etaLabel` | String | `Expected` | The date in words, shown big |
| `stations` | Array | `[]` | `[{ label, detail?, at? }]` |
| `current` | Number | `0` | Station in progress (it pulses; still under reduced motion) |
| `finished` | Boolean | `false` | |
| `latest` | Object | | `{ text, by?, at? }`, the last update |
| `note` | String | | A reassurance line at the bottom |

No events.

Accessibility: `aria-current="step"` on the current station.

## `<vg-voice-mode>`

| Prop | Type | Default | |
|---|---|---|---|
| `transcript` | String | | |
| `keywords` | Array | `[]` | Phrases marked as understood |
| `actions` | Array | `[]` | `[{ label, at, icon?, note?, needsYes? }]`: shown once `at` words are heard |
| `state` | String | `listening` | `listening`, `thinking`, `speaking`, `idle` |
| `heading` | String | `Assistant` | |
| `pace` | Number | `240` | ms per word while playing |
| `autoplay` | Boolean | `false` | |

Method `play()`. Events: `vg-mute { muted }`, `vg-type`, `vg-end`. Costly actions say "Needs your yes".

Each brand composes this screen: the `--vg-voice-*` tokens (defaults in `tokens/tokens.css`) set the shape and place of the mark, the
size and alignment of the words, how a key word is drawn and how it arrives, and the call buttons. Over 24 words (16 when three actions or more share the screen) the type steps down;
the call buttons stay at the bottom of the screen while the rest scrolls.

## `<vg-not-sure>`

| Prop | Type | | 
|---|---|---|
| `heading`, `heard`, `understood` | String | The question, the customer's words, what was understood |
| `options` | Array | `[{ id, title, detail?, icon? }]`, two or three |
| `chosen` | String | Id of the chosen option (`aria-pressed`) |

Events: `vg-choose { id, option }` (cancelable), `vg-person`.

## `<vg-human-handoff>`

| Prop | Type | Default | |
|---|---|---|---|
| `person` | Object | | `{ name, role }`; initials stand in for a photo |
| `wait` | String | | "About 6 minutes" |
| `status` | String | `queued` | `queued` or `joined` |
| `summary` | Array | `[]` | What the person will already know |
| `kept` | Number | `0` | Messages kept for them |

Events: `vg-stay { status }`, `vg-callback`.

## `<vg-customer-receipt>`

| Prop | Type | Default | |
|---|---|---|---|
| `heading` | String | `Done` | |
| `amount`, `currency` | Number, String | | |
| `what`, `reference`, `arrives`, `method` | String | | `arrives` is an honest estimate ("Usually 3 to 5 working days") |
| `at`, `undoUntil` | String | | ms or ISO |
| `noUndoReason` | String | | |
| `now` | Number | `0` | Fixed demo clock |
| `status` | String | `done` | `done` or `undone` |

Events: `vg-undo` (cancelable), `vg-share`, `vg-save`.

## `<vg-waiting>`

| Prop | Type | Default | |
|---|---|---|---|
| `heading`, `lede`, `note` | String | | |
| `steps` | Array | `[]` | Strings or `{ label, detail? }` in the customer's words |
| `active` | Number | `0` | Step in progress |
| `pace` | Number | `1300` | ms per step while playing |
| `autoplay` | Boolean | `false` | |

Method `play()`. No events.

Accessibility: progress changes are announced politely.

## Gallery

`client/gallery.html`: dark stage, phones in a hand-placed staggered composition, museum captions, live demos
start as each phone scrolls into view. Headless Chrome (and `?still`) gets the final frame of every entrance so
`tools/shot.sh` captures are not mid-animation.
