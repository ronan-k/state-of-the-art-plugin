# States

Every state a screen can be in besides the happy path, and the feedback that goes with it.
`import '../states/index.js'` registers every element. Live examples: `docs/index.html?lib=states` (one page per part, `docs/c.html?c=<tag>`).

Rules the library holds itself to:

- No loading UI before 150 ms; once shown it stays at least 400 ms. Latest request wins.
- An empty area says why it is empty and offers a next step. An error says what happened, what is safe, and what to do.
- Undo instead of "Are you sure?". A confirmation only where undo cannot exist.
- Status changes are spoken without moving focus; focus moves only when the thing that held it went away.

## Files

| File | What |
|---|---|
| `async-machine.js` | `createAsync()`: state machine for one async resource. DOM-free. |
| `backoff.js` | `backoffDelay()`, `createRetry()`: retry timing with a countdown. DOM-free. |
| `toast-queue.js` | `createToastQueue()`: visible/queued toasts and their timers. DOM-free. |
| `undoable.js` | `undoable()` with an injected `toast`. DOM-free. |
| `format.js` | `progressText()`, `asyncMessage()`, `formatElapsed()`, `formatCountdown()`, `plural()`. DOM-free. |
| `clock.js` | `realClock`, `fakeClock()`: the injectable clock all of the above take. |
| `_icons.js` | Extra glyphs (`offline`, `online`, `slow`, `filter`) and the four empty-state drawings. |
| `_util.js` | `deepActive()`, `toMs()`. |
| `_selftest.js`, `_selftest.html` | Browser smoke test and its fixture page: open `states/_selftest.html` (results listed on the page and in the console). |

## `createAsync({ load, isEmpty, isPartial, delay, minVisible, clock })`

```js
const m = createAsync({ load: ({ signal, attempt }) => fetch(url, { signal }).then((r) => r.json()) });
m.subscribe((s) => render(s.view, s.data));
m.run();      // idle → loading → ready | empty | partial | error
m.run();      // from ready: refreshing, the old data stays in s.data and on screen
m.retry();    // after an error; s.attempt counts up, reset on success
m.cancel();   // drop the request, go back to what was on screen
```

`state`: `{ status, view, data, error, attempt, busy, stale }`. `status` changes at once (use it for `aria-busy`);
`view` is what to show and follows the flicker rules. `load` returning `{ items, failed: [...] }` with a non-empty
`failed` gives `partial`. `run()` and `retry()` resolve with the state once the latest request has settled.

## `<vg-async>`

| Prop | Type | Default | |
|---|---|---|---|
| `state` | String | `''` | Force `loading`, `ready`, `empty`, `error`, `refreshing` or `partial`. Empty: the machine decides. |
| `label` | String | `items` | Plural noun for announcements: "refund requests". |
| `label-one` | String | | Singular: "refund request". |
| `count` | Number | from data | Number announced in "Loaded 12 orders". |
| `delay` / `min-visible` | Number | 150 / 400 | Flicker rules, ms. Read when `load` is set. |
| `quiet` | Boolean | false | No announcements. |
| `load` (property) | Function | | `async ({ signal, attempt }) => data`. Setting it starts the first load. |

Methods: `run()`, `retry()`. Getters: `view`, `machine`.
Slots: `loading`, `empty`, `error`, `partial` (a notice shown above the ready content), `ready`, default (shown with ready).
Fallbacks exist for loading (row skeleton), empty (one line) and error (`<vg-error>` wired to `retry()`).
Events: `vg-async-state` `{ state, from, data, error }` when the view changes; `vg-async-settled` `{ status, data, error }` each time a request finishes. A `vg-retry` bubbling from inside (a slotted `<vg-error>`) calls `retry()`.

Accessibility: `aria-busy` on the host; "Loading…", "Loaded 12 orders", "No orders", "Couldn't load orders" spoken politely; if focus was inside content that went away, it moves to the error heading (error) or to the region, never to `<body>`.

## `<vg-skeleton>`

| Prop | Type | Default | |
|---|---|---|---|
| `variant` | String | `line` | `line`, `text`, `row`, `table`, `box`, `circle`. |
| `lines` | Number | 3 | `text`: number of lines; the last is short. |
| `rows` | Number | 3 | `row`, `table`. |
| `columns` | String | `2fr 1fr 1fr` | `table`: the real table's grid tracks. |
| `row-height` | Number | 48 | `row`, `table`: px, to match the real row. |
| `width` / `height` | String | | `line`, `box`, `circle`. |
| `no-avatar` | Boolean | false | `row`. |

Slot `shape`: your own layout made of nested `<vg-skeleton>` bones.
CSS: `--vg-skeleton-pad` sets the horizontal padding of rows. The sweep stops under reduced motion.

Accessibility: always `aria-hidden`; around your own `shape`, that is all the outer one does.

## `<vg-empty>`

| Prop | Type | Default | |
|---|---|---|---|
| `variant` | String | `first-use` | `first-use`, `no-results`, `cleared`, `no-access`. |
| `heading` | String | per variant | Why it is empty. |
| `message` | String | per variant | What appears here or what to do. Or the default slot. |
| `filters` | Array | `[]` | `no-results`: strings or `{ id, label, value }`. |
| `action-label` | String | | Primary action. `no-results` with filters defaults to "Clear filters". |
| `secondary-label` | String | | Second action. |
| `plain` | Boolean | false | No line drawing (`first-use` shows one by default). |
| `level` | Number | 3 | Heading level. |

The four variants do not share one layout: `first-use` has the 56px drawing; `no-results` has none (the filter
chips are the content); `cleared` is a single line with a circled check and its action at the end; `no-access`
puts a lock before the heading. Slotting your own `art` shows a drawing in any variant.

Slots: default (message), `art` (your own 56px line SVG), `actions`.
Events: `vg-action`, `vg-secondary`, `vg-clear-filters` `{ filters }`, `vg-remove-filter` `{ filter }`.

Keyboard: every filter's remove control and every action is a button.

## `<vg-error>`

| Prop | Type | Default | |
|---|---|---|---|
| `variant` | String | `block` | `inline`, `block`, `page`. |
| `heading` | String | | What happened, in plain words. |
| `message` | String | | Why and what it means. Or the default slot. |
| `saved` / `not-saved` | String | | What is safe / what was lost. |
| `retry-label` | String | `Try again` | |
| `no-retry` | Boolean | false | Hide the retry button. |
| `attempt` | Number | 0 | Failures so far; the host raises it after each one. |
| `max-attempts` | Number | 0 | Stop auto-retrying here; shown as "Tried 2 of 5 times". |
| `auto-retry` | Boolean | false | Retry after a backoff wait (1 s, 2 s, 4 s … 30 s max) with a countdown. |
| `retrying` | Boolean | false | A retry is in flight. |
| `alt-label` / `alt-href` | String | | Another way forward (button, or link with `alt-href`). |
| `detail` | String | | Raw error, inside a "Technical details" disclosure. |
| `reference` | String | | Reference id with a Copy button. |
| `alert` | Boolean | false | Set when a user action caused it: heading and message become `role="alert"`. |
| `level` | Number | 3 | Heading level. |

Slots: default (message), `actions`. Method: `focus()` moves focus to the heading.
Events: `vg-retry` `{ attempt, manual }` (button or countdown), `vg-alt` (cancelable).

Accessibility: the countdown sits outside the alert so it is not re-announced each second; the heading is prefixed "Error:" for screen readers; icon + colour + text.

## `toast()`, `undoable()`, `<vg-toaster>`

```js
import { toast, undoable } from '../states/toaster.js';
toast({ message: 'Note saved on order #4821', tone: 'success' });
toast({ message: "Couldn't email Camille", detail: 'The refund went through.', tone: 'error', action: { label: 'Send again', onAction } });
await undoable({ do, undo, commit, message: 'Deleted the request from Camille Durand', window: 6000 }); // → { status }
```

`toast({ message, detail, tone, action: { label, onAction }, duration, countdown, onDismiss, id })` → `{ id, dismiss() }`.
`tone`: `info`, `success`, `warning`, `error`. Default duration 5 s, 8 s with an action; `error` never auto-dismisses.
Reusing an `id` updates that toast. `undoable` resolves with `committed`, `undone`, `reverted` (commit failed, undone for you) or `failed`.
`toast()` creates a `<vg-toaster>` in `<body>` if there is none.

| Prop | Type | Default | |
|---|---|---|---|
| `placement` | String | `bottom-end` | `bottom-end`, `bottom-start`, `bottom-center`, `top-end`, `top-start`, `top-center`. |
| `shortcut` | String | `F6` | Key that moves focus to the newest toast and back. |

Keeping it clear of the page's own controls: the stack sits 16px from the viewport edges. Set these custom properties on
the `<vg-toaster>` or on `:root` when a sticky bar or a button group lives in that corner:

| Custom property | Default | |
|---|---|---|
| `--vg-toaster-offset-block` | `--vg-toaster-offset`, else `var(--vg-s-6)` | Distance from the top or bottom edge (by placement): the height of your sticky bar plus a gap. |
| `--vg-toaster-offset-inline` | `--vg-toaster-offset`, else `var(--vg-s-6)` | Distance from the side edge. |
| `--vg-toaster-offset` | `var(--vg-s-6)` | Both at once. |

`toast({ placement })` sets the placement only when that call creates the toaster.

Behaviour: 3 visible, the rest queue (their timers start when they appear); timers pause on hover, on focus inside, and while the tab is hidden.

Keyboard: `F6` to the newest toast and back; `Tab` between its buttons; `Escape` dismisses the focused toast and returns focus. Touch: swipe sideways.

Accessibility: `role="region"` "Notifications"; each toast is announced politely through the shared live region ("Undo available: press F6"); a toast never takes focus.

## `<vg-progress>`

| Prop | Type | Default | |
|---|---|---|---|
| `variant` | String | `bar` | `bar`, `indeterminate`, `steps`. |
| `label` | String | | What is in progress. Required. |
| `value` / `max` | Number | 0 / 100 | `bar`. |
| `unit` / `units` | String | | "refund" / irregular plural. Without a unit the bar shows a percentage. |
| `steps` | Array | `[]` | `steps`: step names. |
| `step` | Number | 1 | `steps`: current step, 1-based. |
| `state` | String | `running` | `running`, `done`, `failed`. |
| `started-at` | String | on connect | `indeterminate`: start time for the elapsed counter. |
| `note` | String | | Line under the bar. |

Accessibility: `role="progressbar"` labelled by the label, `aria-valuetext` such as "7 of 12 refunds, 58%", "Step 2 of 4: Check the balance", "Exporting report, 12 s elapsed"; done and failed are announced.

## `<vg-banner>`

| Prop | Type | Default | |
|---|---|---|---|
| `kind` | String | `info` | `offline`, `degraded`, `read-only`, `session`, `info`. |
| `lead` / `message` | String | per kind | Condition / what it means. Message also via the default slot. |
| `action-label` | String | | `session` defaults to "Stay signed in". |
| `dismissible` | Boolean | false | Honoured for `degraded` and `info` only. |
| `auto` | Boolean | false | `offline`: follow `navigator.onLine`; shown only while offline. |
| `offline` | Boolean | false | `offline`: force it (own connectivity check, or a demo). |
| `pending` | Number | 0 | `offline`: changes waiting to sync. |
| `expires-at` | String | | `session`: end time (ms or ISO). |
| `warn-at` | Number | 300000 | `session`: show this many ms before the end. |

Events: `vg-offline`, `vg-online` `{ pending }`, `vg-stay` (set a new `expires-at`), `vg-expired`, `vg-signin`, `vg-action`, `vg-dismiss` (cancelable).
Getter: `visible`. Going back online shows "Back online" for 4 s.

Accessibility: the ticking countdown is hidden from assistive tech; the 5-minute and 1-minute marks and the end are announced.

## `<vg-confirm>`

| Prop | Type | Default | |
|---|---|---|---|
| `open` | Boolean | false | |
| `heading` | String | | The question, naming the object. |
| `consequence` | String | | What goes with it. "This can't be undone." is always added. |
| `confirm-label` | String | `Delete` | Verb and object. |
| `cancel-label` | String | `Cancel` | |
| `typed` | String | | The name the user must type exactly. |
| `modal` | Boolean | false | Use a native `<dialog>` opened with `showModal()`. |
| `busy` / `busy-label` | Boolean / String | false / `Working…` | |

Colour: a destructive confirm is a costly action, so the edge, the "can't be undone" line and the button use
`--vg-costly`; `--vg-fail` appears only on the "doesn't match" hint. The modal backdrop is the page colour at 78%
(`color-mix`), the same rule in light, dark and under `data-theme`; override it with `--vg-scrim`.

Methods: `show()`, `close()`. Slot: default (extra detail). Events: `vg-confirm` `{ typed }` (cancelable: `preventDefault()` keeps it open), `vg-cancel`.

Keyboard: opens with focus on the name field, or on the safe button; `Escape` cancels; `Enter` in the name field confirms; focus returns to the opener. Opened in the markup at page load it does not take focus.

## `<vg-inline-edit>`

| Prop | Type | Default | |
|---|---|---|---|
| `value` | String | | The saved value. |
| `label` | String | | Field name. |
| `placeholder` | String | `Add` | Shown when empty. |
| `state` | String | `idle` | `idle`, `editing`, `saving`, `saved`, `failed`. |
| `error` | String | | Why the save failed. |
| `maxlength` | Number | 0 | |
| `save` (property) | Function | | `async (value, { previous })`; throw to fail. |

Without `save`: listen to `vg-save` `{ value, previous }` and call `resolve()` or `reject(message)`. Getter: `draft`.
Events: `vg-save`, `vg-saved` `{ value, previous }`, `vg-save-failed` `{ value, error }`, `vg-discard` `{ value }`.

Keyboard: the value is a button (Enter or Space edits); `Enter` saves, `Escape` cancels. On failure the field reopens with the typed text; focus goes back to it only if it was still in the component.

## `<vg-state-switcher>` (development aid)

| Prop | Type | Default | |
|---|---|---|---|
| `value` | String | `live` | `live`, `loading`, `empty`, `error`, `partial`, `ready`, `long`, `slow`. |
| `states` | Array | all | Which to offer. |
| `for` | String | | id of the `<vg-async>`; default: the first one inside. |
| `label` | String | `Preview state` | |

Sets `state` on the target for loading, empty, error, partial and ready; clears it for `live`, `long`, `slow`.
Event: `vg-force-state` `{ state, target }` on user choice: the host handles `long` (swap in worst-case data) and `slow` (delay the request).

Keyboard: a radio group: one tab stop, arrows move and select, Home and End jump.
