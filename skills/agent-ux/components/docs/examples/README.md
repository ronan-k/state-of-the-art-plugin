# Examples

One file per part: `docs/examples/<tag>.html`. Each file is a list of `<vg-example>` blocks; `node docs/build.mjs`
turns them into `docs/data/parts/<tag>.json`, and `docs/frame.html?c=<tag>&ex=<id>` runs one of them alone on a page.

```html
<vg-example id="waiting" title="Waiting for approval" note="One sentence on what this state shows." card>
  <vg-approval id="ap"></vg-approval>
  <div class="ex-bar" data-nocode>
    <button type="button" id="ap-reset">Reset</button>
    <p class="ex-ev" id="ap-ev">Approve, edit or cancel to see the event.</p>
  </div>
  <script type="module">
    const el = document.getElementById('ap');
    el.approval = { /* … */ };
  </script>
</vg-example>
```

| Attribute | Meaning |
|---|---|
| `id` | Short and stable, used in addresses. Prefer the shared words: `overview`, `idle`, `running`, `waiting`, `done`, `failed`, `empty`, `long`. |
| `title` | Two to five words, sentence case. |
| `note` | One sentence: what the reader should notice. |
| `card` | On exactly one example per part: the one shown on the gallery card (a 520 × 390 window, top left of the example). |
| `stage` | `pad` (default, 24 px padding), `flush` (no padding), `center` (small part centred), `phone` (the content is slotted into a phone frame that wears the chosen brand), `dark`. |
| `width` | Maximum width of the example in px, for parts that should not stretch (a card, a strip). |
| `height` | Minimum height of the preview on the part's page, in px, for an example that opens something over the page (a drawer, a menu). It then starts at the top. |
| `imports` | Extra modules to load before the example, space separated, relative to `docs/` (`../genui/index.js`). The part's own library index is always loaded. |

Check an example with `node tools/cap.mjs "docs/frame.html?c=<tag>&ex=<id>" out.png --w 900 --h 700` (true viewport, phone widths included; prints console errors and import failures).

Rules:

- Every example stands alone: its own data, its own script, ids unique inside it. Nothing may depend on another example or on the page.
- Scripts are `type="module"`. Imports are relative to `docs/` (`import { createRunStore } from '../genui/index.js'`).
- Mark what the reader should not copy with `data-nocode` (control bars, event readouts). It runs, but the Code tab leaves it out. `data-nocard` hides an element on the gallery card.
- Layout helpers come from `docs/frame.css` only: `ex-stack`, `ex-stack-lg`, `ex-row`, `ex-row-center`, `ex-grid-2`, `ex-narrow`, `ex-medium`, `ex-label`, `ex-bar` (+ `button`, `ex-ev`), `ex-panel`, `ex-title` (a panel's heading), `ex-rows` (its rows: words left, the part right), `ex-prose`, `ex-chat` (a 420 px tall box for a thread), `ex-pad`, `ex-btn` (a plain button or link in slotted content). No inline hex colours, no px font sizes: kit tokens.
- Content is realistic and from one world: a support team's refund desk (orders, customers, tickets, emails), or the brand's own world for client parts. No lorem ipsum, no exclamation marks.
- The React tab writes itself: `reactFile` in `docs/code.js` turns the running example into a complete file (imports, its data as typed constants, handlers to fill in). A `<template data-react>` with a complete, running file is only read for blocks.
- What is copied must look like what is shown. The snippet carries the rules of the `ex-*` classes it uses, the width, the brand and the theme by itself; scripts come last, after the markup; a new `ex-*` class goes in `HELPERS` in `docs/code.js` too. `node tools/paste-check.mjs --only <tag>` compares the pasted page with the preview.
- An example must work in every brand and in light and dark: never set colours, let tokens do it.
