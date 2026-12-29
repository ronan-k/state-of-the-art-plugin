# Controls

Everything a finger presses, and the small round marks beside it. `import '../controls/index.js'` registers every element.

Rules the library holds itself to:

- One feel per brand, from the press tokens alone. `giveOf()` turns `--vg-press-scale`, `-x` and `-y` into one number, how much the brand gives (0.12 by default, 0.3 for Wobble, 0 for Orvelle, Segfault and Lapcount). It sizes every bounce, squash and swing. A brand whose `--vg-swap-distance` is 0 fades where the others slide.
- A press is shown for at least its own duration, even when the tap was shorter. Every movement can be interrupted: a second click starts from where things are.
- 44 px high in the default brand (`--vg-control-h` + 12), 54 px with `size="lg"`; on a touch screen never under 44. `size="sm"` is the dense desktop height.
- A control that is held (busy, soon, disabled) stays reachable by keyboard and lets no click out.
- Controls with a value take part in a `<form>`: give them a `name`. They go back to their first value on reset.
- Under reduced motion nothing moves and the end state is right at once.

"Alert" is `--vg-costly`, the kit's colour for what waits for a person. `--vg-fail` stays for things that failed.

Each change event is `cancelable`: call `preventDefault()` and the control stays as it was.

## `<vg-button>`

| Prop | Type | Default | |
|---|---|---|---|
| `variant` | String | `secondary` | `primary`, `secondary`, `danger` (asks first), `confirm` (does it), `link` |
| `size` | String | `md` | `sm`, `md`, `lg` |
| `icon` | String | | Icon before the label: `plus` to add to a list, `arrow-left` to go back |
| `busy`, `busy-label` | Boolean, String | false, `One moment` | Holds the button and shows the waiting words beside it, spoken politely |
| `soon` | String | | Mention of an announced feature: "Soon", "In March" |
| `disabled` | Boolean | false | |
| `href` | String | | A real link. Script addresses are ignored. |
| `type` | String | `button` | `submit` and `reset` act on the surrounding form |
| `wide` | Boolean | false | Full width |

Slot: the label. Event: the native `click`. For a deletion use `<vg-danger-button>`, which owns the whole flow.

Keyboard: a native button or link. Busy keeps the focus.

## `<vg-icon-button>`

| Prop | Type | Default | |
|---|---|---|---|
| `icon` | String | `dots` | Any core icon, or `bell`, `heart`, `star`, `bookmark`, `home`, `bag`, `gift`, `ticket`, `server`, `arrow-left` |
| `label` | String | | Required: spoken name and tooltip |
| `look` | String | `plain` | `disc` is round and outlined |
| `size` | String | `md` | |
| `count`, `count-label` | Number, String | 0 | Badge at the corner; the icon swings when it grows |
| `href`, `disabled` | | | As on `<vg-button>` |

Event: the native `click`. Keyboard: a native button or link; the count is part of its spoken name.

## `<vg-toggle-button>`

| Prop | Type | Default | |
|---|---|---|---|
| `on` | Boolean | false | |
| `label`, `label-on` | String | | Words while off and on. The spoken name is always `label`; `aria-pressed` says the state. |
| `icon`, `icon-on` | String | `plus`, `check` | `none` for no icon. The same name twice gives a filled icon when on. |
| `icon-only` | Boolean | false | A favourite: the icon in a square |
| `look` | String | `solid` | `tint` for a soft fill |
| `size`, `disabled` | | | |

| Event | Detail | |
|---|---|---|
| `vg-toggle-change` | `{ on }` | Cancelable |

Keyboard: Space or Enter.

## `<vg-danger-button>`

Button, then `<vg-confirm>` in the same place, then a line that says it is done. Prefer an Undo wherever one can exist.

| Prop | Type | Default | |
|---|---|---|---|
| `label` | String | `Delete` | The first button |
| `heading`, `consequence` | String | | The question, naming the thing, and what goes with it |
| `confirm-label`, `cancel-label` | String | `Delete for good`, `Keep it` | |
| `typed` | String | | A name to type first |
| `done-label` | String | | The line left behind. Empty: the first button comes back. |
| `step` | String | `idle` | `idle`, `asking`, `done` |
| `busy`, `busy-label` | Boolean, String | false, `Working` | |

| Event | Detail | |
|---|---|---|
| `vg-confirm` | `{ typed }` | From the inner `<vg-confirm>`. Cancelable: prevent it to do the work, set `busy`, then call `done()`. |
| `vg-cancel` | | |

Methods: `ask()`, `done()`. Keyboard: focus opens on the safe answer, Escape goes back to the first button, and once done the focus is on the line.

## `<vg-segmented>`

| Prop | Type | Default | |
|---|---|---|---|
| `options` | Array | | `[{ id, label, icon?, disabled? }]`, two to five |
| `value` | String | first option | |
| `label` | String | | Spoken name of the group |
| `look` | String | `solid` | `line`: a rule under the choice, no box |
| `size`, `wide`, `disabled` | | | |

| Event | Detail | |
|---|---|---|
| `vg-segmented-change` | `{ value, previous }` | Cancelable |

Keyboard: one tab stop; arrows move and choose, wrapping; Home and End. When the labels do not fit, the icons go first, then the words wrap.

## `<vg-filter-pills>`

| Prop | Type | Default | |
|---|---|---|---|
| `options` | Array | | `[{ id, label, count?, icon?, soon?, disabled? }]` |
| `value` | Array | `[]` | Ids that are on |
| `label` | String | | Spoken name of the group |
| `single` | Boolean | false | At most one |
| `soon-label` | String | `Soon` | |

| Event | Detail | |
|---|---|---|
| `vg-filter-change` | `{ value, id, on }` | Cancelable |

Keyboard: each pill is a tab stop with `aria-pressed`.

## `<vg-stepper>`

| Prop | Type | Default | |
|---|---|---|---|
| `value`, `min`, `max`, `step` | Number | 1, 0, 99, 1 | Values stay on the grid counted from `min` |
| `label` | String | | "Guests" |
| `unit`, `unit-one` | String | | Word under the number, plural and for exactly one |
| `size`, `disabled` | | | |

| Event | Detail | |
|---|---|---|
| `vg-stepper-change` | `{ value, previous }` | Cancelable. Fires at each step while a disc is held. |

Keyboard: arrows add and take away, Home and End jump to the limits. The new value is announced, once at the end of a long press.

## `<vg-rating>`

| Prop | Type | Default | |
|---|---|---|---|
| `value` | Number | 0 | 0: nothing chosen |
| `max` | Number | 5 | 2 to 10 |
| `label`, `low`, `high` | String | | The question and the words under both ends |
| `readonly`, `disabled` | Boolean | false | |

| Event | Detail | |
|---|---|---|
| `vg-rating-change` | `{ value, previous }` | Cancelable |

Keyboard: a radio group, arrows choose. Spoken as "4 out of 5".

## `<vg-radio-group>`

| Prop | Type | Default | |
|---|---|---|---|
| `options` | Array | | `[{ id, label, detail?, disabled? }]` |
| `value` | String | | |
| `label` | String | | The question |
| `inline` | Boolean | false | Side by side when there is room |
| `disabled` | Boolean | false | |

| Event | Detail | |
|---|---|---|
| `vg-radio-change` | `{ value, previous }` | Cancelable |

Native radios, so arrow keys and Space are the browser's. In a brand without curves the round becomes a diamond, never a square: a square is a checkbox. A question asked by an agent, with a frame per answer, is `<vg-choice>`.

## `<vg-mic-button>`

| Prop | Type | Default | |
|---|---|---|---|
| `on` | Boolean | false | |
| `label`, `label-on` | String | `Speak`, `Listening` | |
| `level` | Number | 0 | Loudness, 0 to 1. Set it from your analyser, about every 90 ms. |
| `size`, `wide`, `disabled` | | | |

| Event | Detail | |
|---|---|---|
| `vg-mic-change` | `{ on }` | Cancelable: prevent it when the permission is refused |

It never opens the microphone. Keyboard: Space or Enter.

## `<vg-tab-bar>`

| Prop | Type | Default | |
|---|---|---|---|
| `items` | Array | | `[{ id, label, icon, href?, count?, countLabel?, disabled? }]`, three to six |
| `value` | String | first item | |
| `label` | String | `Main` | Spoken name of the navigation |
| `words` | Boolean | false | Keep every word when narrow, under the icons |

| Event | Detail | |
|---|---|---|
| `vg-tab-change` | `{ value, href }` | Cancelable; preventing it also stops the link |

A `<nav>` with `aria-current="page"`. Under 460 px wide only the active place shows its word. The mark over it is the brand's own (`--vg-mark-w`, `--vg-mark-h`). Keyboard: each place is a tab stop.

## `<vg-row-actions>`

Put one in each row (`<li>`, `<tr>` or `[data-row]`).

| Prop | Type | Default | |
|---|---|---|---|
| `label` | String | | Name of the row, in every spoken label |
| `fixed` | Boolean | false | No arrows |
| `keep` | Boolean | false | No remove button |
| `size`, `disabled` | | | |

| Event | Detail | |
|---|---|---|
| `vg-row-move` | `{ from, to, label }` | Cancelable |
| `vg-row-remove` | `{ index, label, restore }` | Cancelable. `restore()` puts the row back: wire it to an Undo. |

It moves the row itself. When a framework owns the list, prevent the event and wrap your own change: `moveRows(list, () => setOrder(next))`.

Keyboard: focus stays on the arrow after a move, and goes to the next row after a removal. Both are announced.

## `<vg-more-menu>`

| Prop | Type | Default | |
|---|---|---|---|
| `items` | Array | | `[{ id, label, icon?, danger?, disabled?, soon? }]`, `{ separator: true }` |
| `label` | String | `More actions` | Spoken name of the button |
| `open` | Boolean | false | |
| `look`, `size` | String | `plain`, `md` | |

| Event | Detail | |
|---|---|---|
| `vg-menu-select` | `{ id }` | The menu is closed and the focus is back on the button |

Methods: `show(first)`, `close(refocus)`. Keyboard: Down or Up opens; arrows wrap, Home, End, first letters; Escape closes; Tab closes and moves on.

## `<vg-count>`

| Prop | Type | Default | |
|---|---|---|---|
| `value`, `max` | Number | 0, 99 | Above `max` it reads "99+" |
| `tone` | String | `neutral` | `alert` |
| `label` | String | | What is counted, for a screen reader |
| `show-zero` | Boolean | false | |

It is not a live region: announce a new alert where it matters.

## `<vg-initials>`

| Prop | Type | Default | |
|---|---|---|---|
| `name` | String | | Full name, spoken and shown on hover |
| `size` | String | `md` | 28, 36, 52 px |
| `action` | String | | Makes it a button, spoken as this |

## `<vg-dot>`

| Prop | Type | Default | |
|---|---|---|---|
| `kind` | String | `day` | `day`, `listening`, `thinking` |
| `on` | Boolean | false | |
| `order` | Number | 0 | Place in a row: each fills a beat later |
| `label` | String | | Spoken name; empty when text beside it says it |

Method: `pop()` plays the fill again.

## `<vg-list>`

| Prop | Type | Default | |
|---|---|---|---|
| `items` | Array | | Strings or `{ text, detail? }` |
| `kind` | String | `points` | `steps` for numbers |
| `start` | Number | 1 | First number |

The live steps of a run, with their status, are `<vg-steps>`.
