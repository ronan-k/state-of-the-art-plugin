# Layers

The frame of a product, what opens over it, and what it answers.
`import '../layers/index.js'` registers every element. Load `motion/motion.css` too: springs and staggers come from it.

What the library holds itself to:

- One anatomy (`_styles.js`): frame, header strip, foot, gauge, veil. All of it is read from the brand's tokens, no part knows a brand.
- A surface in the page takes the frame border and shadow; a surface that floats takes `--vg-shadow-pop` and is always opaque.
- Large travel follows the brand's curve **without** its overshoot (`calmEase`); the bounce is added on top, a few pixels wide. A brand with `--vg-enter-distance: 0` gets fades.
- Opening and closing are transitions, so either interrupts the other from where it is.
- Modal parts are native `<dialog>`; menus and popovers are native `popover`.
- The veil is `--vg-scrim`, else the brand's darkest tone printed with its page pattern.
- Links go through `safeHref()`: an address that would run code is dropped.

Already in `states/`, reused and not rebuilt: `<vg-banner>` (page-level band, welcome band), `<vg-confirm>` (question in place),
`<vg-progress>` (loading bar, quota), `<vg-skeleton>`, `toast()`.

## Modal layers: `<vg-drawer>`, `<vg-dialog>`, `<vg-command-palette>`

Shared: `open`; methods `show()`, `close()`; events `vg-open`, `vg-close` `{ reason: 'escape' | 'scrim' | 'button' | 'drag' }` (cancelable).
Focus goes to `[autofocus]` in the content, else to the layer, and returns to the opener. The page does not scroll behind.
Tab wraps inside, slotted content included. `Escape` closes. A browser may force a dialog shut on a second Escape in a row even
if you refused the first: keep unsaved text, do not rely on `preventDefault()` alone.

### `<vg-drawer>`

| Prop | Type | Default | |
|---|---|---|---|
| `side` | String | `end` | `start`, `end`, `top`, `bottom` |
| `heading` | String | | Title and accessible name |
| `size` | String | 400px / 86dvh | Width, or maximum height for top and bottom |
| `sticky` | Boolean | false | A click on the veil does not close it |
| `close-label` | String | `Close` | |

Slots: default, `footer`. Drag the header towards the edge to close (from the top, the handle under the content); the buttons do the same.

### `<vg-dialog>`

`heading`, `lead` (one line), `size` (`small`, `medium`, `large`), `sticky`, `close-label`. Slots: default, `footer`.

### `<vg-command-palette>`

| Prop | Type | Default | |
|---|---|---|---|
| `items` | Array | `[]` | `{ id, label, hint, group, icon, keywords, href }` |
| `recent` | Array | `[]` | Shown before anything is typed |
| `label` | String | `Search or jump to` | Name and placeholder |
| `hotkey` | String | `/` | Opens it from anywhere, except while typing. Empty for none |
| `more-label` | String | | Last line, "See all results for" |
| `empty-label`, `empty-hint` | String | | Nothing matches, and what to try |
| `remote` | Boolean | false | You set `items` on each `vg-query` |
| `busy` | Boolean | false | Results are on their way |

Events: `vg-query` `{ query }`, `vg-select` `{ id, item, query }` and `vg-more` `{ query }` (cancelable: it stays open, and `href` is not followed).
Keyboard: up and down move through every group and wrap, `Enter` opens. Whole screen under 560 px.

## `<vg-menu>`

`items` `[{ id, label, icon, hint, href, danger, disabled, group }]`, `label`, `icon`, `align` (`start`, `end`, `center`). Slot `trigger`: your own button.
Methods `show()`, `hide()`, getter `isOpen`. Events: `vg-select` `{ id, item }` (cancelable), `vg-open`, `vg-close`.
Keyboard: up or down on the button opens on the last or first item; arrows, Home, End, letters; `Escape` returns to the button; `Tab` closes.

## `<vg-popover>`

`heading`, `label`, `align`, `width` (px). Slots: `trigger`, default. Same methods, `vg-open` and `vg-close`. Not modal. `Escape` or a click elsewhere closes.

## `<vg-edit-panel>`

`open`, `heading`, `save-label` (empty: no buttons), `cancel-label`. Events `vg-save`, `vg-cancel` (cancelable). In the flow of the page, fades in,
takes focus, gives it back; `Escape` cancels.

## `<vg-page>`

`heading`, `accent` (words of the heading), `eyebrow`, `lead`, `level`, `no-band`, `still`. Slots: `back`, `actions`, default (the blocks).
Methods: `arrive()`, `depart()`, both promises. Events: `vg-arrived`, `vg-departed`.
The delay between blocks is `--vg-stagger-step`, capped at the fifth block rather than by `--vg-stagger-max`: a page has more to show than a list.

```js
await page.depart();
showNextPage();
page.arrive();
```

## `<vg-top-bar>`

`product`, `home`, `section`, `search-label`, `shortcut`, `palette` (id of a palette), `create` (menu items), `create-label`, `alerts` (below 0: no bell),
`account`, `account-items`. Slots: `start`, `alerts`, `actions`, `nav`.
Events: `vg-search`, `vg-create` `{ id, item }`, `vg-alerts` `{ count }`, `vg-account` `{ id, item }`, `vg-home` (cancelable).
Sticky; it reflects `condensed` once the page has moved. Under 700 px the search is a loupe and words leave the buttons.
Slotted controls sit in the brand's header strip, where the text and surface tokens are the strip's own.

## `<vg-side-rail>`

`items` `[{ id, label, icon, href, count, group }]`, `current`, `collapsed`, `fixed` (no fold button, for a drawer), `label`. CSS: `--vg-rail-w` (176px).
Events: `vg-navigate` `{ id, item }` (cancelable), `vg-fold` `{ collapsed }`. Keyboard: links and buttons in Tab order.

## `<vg-footer>`

`name`, `line`, `links` `[{ label, href, group }]`, `legal`, `label`. Default slot under the sentence.

## `<vg-notice>`

`tone` (`neutral`, `success`, `warning`, `error`), `heading`, `message` (or the slot), `action-label`, `dismissible`, `live` (read aloud when it appears).
Events: `vg-action`, `vg-dismiss` (cancelable, then it removes itself).

## `<vg-verdict>`

`label`, `figure` (formatted text), `verdict`, `tone` (`good`, `watch`, `bad`, `neutral`), `note`, `level`,
`scale` `{ value, min, max, limit, low, high, minLabel, maxLabel, limitLabel, rangeLabel }`. The drawing is hidden from assistive tech; the labels of the limit and range are read.

## `<vg-undo-bar>`

`open`, `message`, `undo-label`, `undone-label`, `duration` (10000 ms), `placement` (`inline`, `bottom`). CSS: `--vg-undo-offset`.
Method `show(message)`, getter `left`. Events: `vg-undo` `{ message, left }` (cancelable), `vg-expire`.
The delay stops on hover, on focus and while the tab is hidden. It never takes focus by itself.

## `<vg-busy-region>`

`busy`, `label`, `done-label`, `show-label`, `block`. Sets `aria-busy`; the label is read after 400 ms, so quick work stays silent.

## `<vg-timer>`

`label`, `seconds`, `state` (`idle`, `running`, `paused`, `done`), `muted`, `compact`. Methods `start()`, `pause()`, `reset()`, `stop()`; getter `left`.
Events: `vg-start`, `vg-pause` `{ left }`, `vg-done` `{ label }`, `vg-stop`. It rings and vibrates only after a click on Start or on the sound button, 30 s at most.

## `<vg-level-meter>`

`level` (0 to 1), `state` (`level`, `working`, `speaking`, `off`), `label`, `show-label`, `size` (px).
