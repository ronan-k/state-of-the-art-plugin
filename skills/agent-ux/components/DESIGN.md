---
name: Agent UX components
version: 0.1
updated: 2026-12-18
tokens: tokens/tokens.css
---

# Design system

The kit is for the person who supervises an agent that acts: they set the goal,
watch, step in, and recover. The interface is an instrument panel, not a chat.

**Positioning sentence:** every action an agent takes is sorted by how hard it is to take back, and the screen
changes shape accordingly.

**Feel:** dense and calm.

## Where the values come from

| Reference (outside web UI) | What was taken |
|---|---|
| Air-traffic flight progress strips | One action = one strip: a coloured edge, fixed columns, time first. See `vg-receipt`. |
| Swiss station departure boards | Tabular numerals, time in a monospace column, hierarchy by weight not size. |
| Laboratory notebooks | Facts and assumptions are different kinds of line and never mix. See `vg-evidence`. |
| Railway line diagrams | A run is a line with stations. See `vg-run-track`, the signature element. |

## Colour

Colour is rationed. Surfaces are neutral; chroma appears for exactly two reasons.

| Token | Role |
|---|---|
| `--vg-ink` | The agent: its presence mark, the primary action, focus |
| `--vg-read` / `--vg-write` / `--vg-costly` | Risk tier of an action: read only, reversible, needs approval |
| `--vg-ok` / `--vg-warn` / `--vg-fail` | Outcome of something that already happened |
| `--vg-bg`, `--vg-surface`, `--vg-surface-2`, `--vg-line`, `--vg-line-strong` | Page, panels, wells, rules |
| `--vg-fg`, `--vg-fg-2`, `--vg-fg-3` | Text: primary, secondary, tertiary (all at least 4.5:1 on surface) |

Each chromatic token has a `-soft` background partner. Light and dark are both first-class; components never
branch on theme.

## Type

- UI text: the system sans (`--vg-font-sans`). Display: `--vg-font-display` for page titles only.
- Machine data (times, ids, amounts, tool names): `--vg-font-mono` with tabular numerals.
- Scale: 11, 12, 13, 14 (body), 16, 20, 28. Emphasis comes from weight 550–650, not from size jumps.
- Small caps labels (`.caps`): 11px, 600, tracking 0.06em, tertiary colour.

## Space and shape

- 4px grid with 2 and 6 for dense rows: 2, 4, 6, 8, 12, 16, 24, 32, 48.
- Radius 2px (tags) and 6px (panels, controls). Pills only for filter chips.
- Structure is drawn with 1px rules. One shadow exists, for things that float above the page (popovers, toasts).
- Controls are 32px high, 26px in dense rows. Hit targets never below 24px.

## Motion

- Durations 120 / 200 / 320 ms. Enter with `--vg-ease-out`. Only `transform` and `opacity` animate.
- Motion marks a state change (a step finished, a receipt arrived). Nothing loops except a running indicator,
  and that stops under reduced motion.

## Banned

Purple gradients, gradient text, glow, blurred orbs, emoji as icons, three equal cards in a row, a hero with two
buttons, chat bubbles with tails, pill badges on everything, centered grey empty states with a big icon,
"AI-powered" sparkles, exclamation marks.

## Component states every part must show

Default, hover, focus-visible, active, disabled; and for data-bearing parts: empty, loading or running, long content,
failed.
