# Act

The assistant does something on the page and you see it done: the words light up, a dot leaves them, and the thing it
lands on changes at that moment. It works on any element of any page, for something typed or spoken.

```html
<script type="module">
  import { act } from './act/index.js';
  const run = act(word, { target: cell, label: 'Dinner on Friday', apply: () => fill(cell), undo: () => empty(cell) });
  await run.finished;
  run.takeBack();
</script>
```

Files: `engine.js` (`act()`), `act-layer.js` (the drawing), `trace.js` (`trace()`), `_math.js` (timing and paths,
DOM-free), `_dom.js` (rectangles, scrollers), `_bars.js` (level bars), then one file per component.

## `act(source, targets, options)`

`source` is an element, a `Range`, a function returning either, or `null` (the target is dimmed and ringed, no dot).
`targets` is one target or a list; a target is an element, or an object:

| Field | |
|---|---|
| `target` | Element, `Range` or function. May be inside a shadow root or a scrolling box |
| `source` | This target's own source, when it differs |
| `apply(el, item)` | Makes the change, called at the landing. May return a promise, or the element it created |
| `undo(el, item)` | Takes it back. `el` is what `apply` created, if it did. `null`: cannot be undone |
| `label` | What it is, in words: used in the announcement |
| `tier` | `read`, `write` (default) or `costly`. Costly stops short of the target and waits for a yes |
| `ask` | The question asked for a costly target |
| `into` | The target is a place to add to: the dot aims at the free space in it |
| `data` | Anything of yours |

Options: `apply`, `undo`, `tier`, `ask` as defaults for every target; `confirm(item, run)` returning a boolean or a
promise of one; `say` and `unsay` to replace the announcements; `layer`.

Order: the words light up, the page scrolls if needed, the target dims to 25 %, the dot flies, `apply()` runs, the target settles,
a ring stays 1.4 s. At most 3 dots fly at once; further targets follow every 60 ms without a dot.

The run it returns:

| | |
|---|---|
| `status` | `playing`, `waiting`, `paused`, `done`, `stopped` or `back` |
| `items` | Each with `status`: `todo`, `done`, `failed`, `back` or `skipped` |
| `finished` | Promise, resolved when it ends, whatever the ending |
| `approve()`, `decline()` | Answer the costly target it waits on |
| `takeBack()` | Plays it backward from wherever it is; resolves when done. `canTakeBack` says whether there is anything to undo |
| `stop()` | What landed stays, what is in the air goes home |
| `finish()` | Does the rest at once. A costly target still waits |
| `pause()`, `play()` | Hold and resume |

`runs()` lists the runs in progress. A second run on the same target finishes the first one before it starts.

Accessibility: focus never moves; the result is announced once, at the end. With reduced motion, or in a hidden tab, there is
no flight and no scroll animation: the change is made at once and the ring is shown still. The wheel or a touch stops
the automatic scroll.

## `trace(el, kind)`

Marks any element, a table row included, and leaves nothing behind. Kinds: `written` (tint, 1.4 s), `pointed` (10 px halo, 1.2 s),
`target` (outline closing from 14 to 4 px, 900 ms), `row` (rises 4 px), `reply` (rises 6 px). Returns the `Animation` or `null`.

## `<vg-act-layer>`

The sheet the gestures are drawn on. The first `act()` makes one; add your own to set its props or listen in one place.

| Prop | Type | Default | |
|---|---|---|---|
| `mark` | String | `auto` | How the source is marked: `auto`, `halo`, `underline` or `none` |
| `hold` | Boolean | `false` | Keep the rings until `clear()` |

| Event | Detail |
|---|---|
| `vg-act-start` | `{ run, items }` |
| `vg-act-land` | `{ run, item }` |
| `vg-act-wait` | `{ run, item }` a costly target needs a yes |
| `vg-act-end` | `{ run, status, items }` |

Methods: `act(source, targets, options)`, `clear()`. Keyboard: none, it is never focusable, never takes a click and is hidden from
assistive tech. It is drawn above open dialogs.

## `<vg-spoken-line>`

A sentence, typed or heard. The words it understands light up, then become the sources of the action.

| Prop | Type | Default | |
|---|---|---|---|
| `value` | String | | The sentence |
| `label` | String | `Tell the assistant what to do` | Name of the field |
| `placeholder` | String | `Say it in one sentence` | |
| `plan` | Function | | `(text) => [{ word, target, label, tier, ask, yes, into, apply, undo }]`. Property only |
| `voice` | Boolean | `false` | Show the microphone button. The part never opens the microphone |
| `level` | Number 0..1 | `0` | Loudness while listening |
| `state` | String | `idle` | `idle`, `hearing`, `acting`, `waiting`, `done`, `back`. Set by the part |

| Event | Detail |
|---|---|
| `vg-line-change` | `{ text, found }` |
| `vg-line-mic` | `{ on }`, cancelable |
| `vg-line-run` | `{ text, items }`, cancelable |
| `vg-line-done` | `{ text, run }` |
| `vg-line-back` | `{ text, run }` |

Methods: `hear(text, { final })` for a transcript as it arrives, `say(text)`, `go()`, `yes()`, `no()`, `stop()`, `takeBack()`; `run` is the
current run. Keyboard: Enter sends, Shift+Enter adds a line, Escape stops while it acts.

## `<vg-recognised-chips>`

What was understood, sorted into lists. Each chip leaves its word and lands in its list.

| Prop | Type | Default | |
|---|---|---|---|
| `lists` | Array | | `[{ id, label, empty }]` |
| `chips` | Array | | `[{ id, text, note, list }]` |
| `noun` | String | `item` | What a chip is called when removed |

| Event | Detail |
|---|---|
| `vg-chips-cancel` | `{ chips }`, cancelable |
| `vg-chip-remove` | `{ chip }`, cancelable |

Methods: `take(chips)`, each with an optional `from` (element or `Range`) to leave from; `cancel(ids)`, all of them by default.
Keyboard: Tab to each remove button; focus moves to the next chip when one goes.

## `<vg-proposals>`

Numbered proposals. The chosen one rises to the top while the others leave.

| Prop | Type | Default | |
|---|---|---|---|
| `heading` | String | | The question they answer |
| `items` | Array | | `[{ id, title, lines, mark, price }]`; `mark` is the phrase to highlight |
| `reading` | String | | Id of the one being read aloud: it lifts |
| `chosen` | String | | Id of the chosen one |
| `action` | String | `Choose` | Label of the button |

| Event | Detail |
|---|---|
| `vg-proposal-choose` | `{ item, number }`, cancelable |
| `vg-proposal-reopen` | `{ id }`, cancelable |

Methods: `choose(idOrNumber)`, `reopen()`. Keyboard: 1 to 9 choose while the focus is inside; Tab and Enter on the buttons.
Choosing records a choice and does nothing else: put a costly follow-up behind its own yes.

## `<vg-touched>`

Wraps something the assistant wrote. The tint fades; who wrote it, what was there before and Put back stay.

| Prop | Type | Default | |
|---|---|---|---|
| `kind` | String | `written` | `written`, `pointed`, `target`, `row` or `reply` |
| `on` | Boolean | `false` | Written by the assistant. Setting it plays the trace |
| `by` | String | `Assistant` | Who wrote it |
| `was` | String | | What was there before; offers Put back |
| `note` | String | | Why, or from where |

Event: `vg-touched-back` `{ was }`, cancelable; the page restores the value. Method: `mark()` plays the trace again.
Keyboard: Put back is a button; focus goes to the content afterwards.

## `<vg-assistant-panel>`

The assistant beside the page: its mark (`<vg-presence>`), what it is doing, the last thing said, the history, a field.

| Prop | Type | Default | |
|---|---|---|---|
| `open` | Boolean | `false` | Shown |
| `layout` | String | `docked` | `docked` or `column` |
| `name` | String | `Assistant` | |
| `state` | String | `idle` | `idle`, `listening`, `thinking`, `speaking`, `acting`, `waiting`, `error` or `offline` |
| `label` | String | state name | What it is doing, in plain words |
| `level` | Number 0..1 | `0` | Loudness of the voice |
| `messages` | Array | | `[{ id, role: 'user' \| 'agent', text }]` |
| `history` | Boolean | `false` | Show everything said |
| `voice` | Boolean | `true` | Show the microphone button |
| `placeholder` | String | `Ask for something` | |

| Event | Detail |
|---|---|
| `vg-panel-close` | `{}`, cancelable |
| `vg-panel-history` | `{ open }` |
| `vg-panel-mic` | `{ on }` |
| `vg-panel-send` | `{ text }`, cancelable |

Slot `line` replaces the field, for example with a `<vg-spoken-line>`. Methods: `show()` opens and focuses the field, `close()` gives
the focus back to what opened it, `toggleHistory()`. Keyboard: Enter sends, Escape closes.

## How a brand changes the gesture

The path and timing come from the brand's own `--vg-dur-3`, `--vg-ease-out`, `--vg-ease-in-out`, `--vg-spring-snappy`,
`--vg-enter-distance` and `--vg-stagger-step`: a `steps()` curve hops cell by cell, an overshooting one lands with a bounce.
These are optional, each with a fallback:

| Token | Fallback | |
|---|---|---|
| `--vg-act-arc` | 0.26; 0.42 with an overshooting curve; 0 with `steps()` | Height of the arc, as a share of the distance. 0 is a straight line |
| `--vg-act-sway` | 0 | Side to side drift, px |
| `--vg-act-turn` | 0 | Degrees turned in flight, or `path` to point where it goes |
| `--vg-act-trail` | `none` (`ghost` with a `steps()` curve) | `none`, `line`, `dash` or `ghost` |
| `--vg-act-dash` | `0.5 7` | Dash pattern of `dash` |
| `--vg-act-dot-size`, `--vg-act-dot-radius` | 12px, 50% | |
| `--vg-act-dot-shape`, `--vg-act-dot-bg` | none, the ink | A `clip-path` and a background |
| `--vg-act-halo` | 4px | Halo around the dot |
| `--vg-act-ring-w`, `--vg-act-ring-style` | 2px, solid | |
| `--vg-act-glow`, `--vg-act-fly`, `--vg-act-ring` | from `--vg-dur-3`; the ring 1.4 s | Durations of the source light, the flight and the ring |
