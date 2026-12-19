# Themes

One component kit, several brands. A brand is a stylesheet of tokens scoped to
`:root[data-brand="<id>"]`; custom properties inherit through every shadow root, so one attribute on
the root element re-themes every component: colour, type, shape, density and motion.

```html
<link rel="stylesheet" href="tokens/tokens.css">
<link rel="stylesheet" href="motion/motion.css">
<script type="module">
  import { initBrand, setBrand } from './themes/brand.js';
  initBrand();          // ?brand=<id> wins, then localStorage 'vg-brand', then the default
  setBrand('bonk');     // data-brand on :root, <link data-vg-brand> for themes/bonk.css, stored, vg-brand-change on document
</script>
```

**The rule: components never branch on the brand.** No `if (brand === …)`, no `[data-brand]` selector
inside a component, a docs page or the board. A brand that needs something new gets a token whose
default reproduces the default look, so every other brand keeps working.

| File | What it is |
|---|---|
| `brand.js` | `brands`, `setBrand(id, { persist })`, `getBrand()`, `initBrand()`, `brandInfo(id)`, `brandHref(id)`, `onBrandChange(fn)`. Safe to import in node |
| `<id>.css` | The packs: `bonk`, `orvelle`, `segfault`, `fern`, `overprint` |
| `brand-switcher.js` | `<vg-brand-switcher>` |
| `contrast.js` | DOM-free WCAG maths: `contrast`, `luminance`, `deltaE`, `pairs()`, `checkBrand(tokens)`, `describeFailures(report)` |
| `_parse.js` | DOM-free reader of tokens.css and the packs: `parseBlocks`, `parseBrand`, `resolve`, `colours` |
| `_extract.mjs` | Node: every pack on disk as light and dark token maps. `node themes/_extract.mjs` prints the contrast report |
| `_write.js`, `_sync.mjs` | Writer of a pack's generated tail. `node themes/_sync.mjs` rewrites it, `--check` verifies |
| `make.js` | `makeBrand(options)`: tokens and CSS text of a new brand from six choices, always AA |
| `board.html`, `board.css`, `board.js` | The brand board: `board.html?brand=<id>&theme=light\|dark` (`&part=motion\|screen`, `&embed=1`, `&autoplay=0`) |
| `docs-page.js` | Parts of `docs/themes.html` (wall, motion comparison, token diff, contrast report, editor) |

## The brands

| Brand | Positioning sentence | Fonts (display / text / data) | Motion |
|---|---|---|---|
| **Base** (default) | Every action an agent takes is sorted by how hard it is to take back, and the screen changes shape accordingly. | Avenir Next / system-ui / SF Mono | Quiet: 120/200/320 ms, 0.6 % overshoot, press scales to 0.97 |
| **Bonk** | Bonk delivers snacks at 2 am and refunds a squashed order before you have finished complaining: loud, fast, no small print. | Futura / Avenir Next / Menlo | Bouncy: 140/260/480 ms, spring 700/20 with 28 % overshoot, 20 px travel, the button sinks 3 px into its hard shadow |
| **Maison Orvelle** | Orvelle makes leather goods to order in one workshop; an exchange is handled like a fitting: slowly, by name, in writing. | Didot / Baskerville / Andale Mono | Unhurried: 200/420/700 ms, over-damped, no travel (fades only), a pressed button dims |
| **Segfault Cloud** | Segfault rents bare-metal servers to people who read logs; a billing credit is issued like a commit: terse, timestamped, greppable. | SF Mono everywhere | Stepped: 60/90/140 ms, `steps()` easings, press is inverse video |
| **Hush & Fern** | Hush & Fern sends a monthly box of teas and balms; when one arrives broken the agent apologises once, puts it right, and never hurries you. | Optima / Seravek / Menlo | Calm: 200/380/560 ms, critically damped, 14 px travel, press scales to 0.98 |
| **Overprint Club** | Overprint Club mails a two-colour zine every month; a lost issue is reprinted, and the reprint slip looks like everything they make: two inks, slightly off register. | American Typewriter / Gill Sans / Courier | Stamped: 90/180/300 ms, spring 900/36 with 9.5 % overshoot, 90 ms stagger, press scales to 0.95 |

All companies are invented. Fonts are system fonts with cross-platform fallback stacks; nothing is
downloaded.

## The knobs

Every token a brand may set. Colours must be hex (the contrast check reads them).

| Group | Tokens |
|---|---|
| Type | `--vg-font-sans`, `--vg-font-display`, `--vg-font-mono`, `--vg-text-2xs` … `--vg-text-2xl`, `--vg-leading`, `--vg-leading-tight`, `--vg-tracking-caps` |
| Space and size | `--vg-s-1` … `--vg-s-9`, `--vg-control-h`, `--vg-control-h-sm` (keep it at 24 px or more) |
| Shape | `--vg-radius-sm`, `--vg-radius`, `--vg-radius-pill`, `--vg-border-w`, `--vg-border-style`, `--vg-shadow-pop`, `--vg-shadow-raised` (page panels), `--vg-raise-filter` (a host page may put it on component elements: a `drop-shadow()` follows their frame) |
| Buttons | `--vg-btn-radius`, `--vg-btn-weight`, `--vg-btn-transform`, `--vg-btn-tracking`, `--vg-btn-font`, `--vg-btn-shadow`, `--vg-btn-shadow-active` |
| Fields | `--vg-field-radius`, `--vg-field-shadow` |
| Tier tags | `--vg-tier-radius`, `--vg-tier-border-w`, `--vg-tier-weight`, `--vg-tier-transform`, `--vg-tier-tracking`, `--vg-tier-font` |
| Labels (`.caps`) | `--vg-caps-transform`, `--vg-caps-weight`, `--vg-caps-font` |
| Headings | `--vg-heading-tracking`, `--vg-heading-transform`, `--vg-heading-shadow` (every `h1`–`h4` in a component), `--vg-heading-weight` (page-level headings only, see Limits) |
| Motion | `--vg-dur-1/2/3`, `--vg-ease-out`, `--vg-ease-in-out`, `--vg-spring-snappy` + `-dur`, `--vg-spring-gentle` + `-dur`, `--vg-stagger-step`, `--vg-stagger-max`, `--vg-enter-distance`, `--vg-exit-distance`, `--vg-swap-distance` |
| Press | `--vg-press-scale`, `--vg-press-x`, `--vg-press-y`, `--vg-press-ease`, `--vg-press-filter` |
| Colour, per mode | `--vg-bg`, `--vg-surface`, `--vg-surface-2`, `--vg-line`, `--vg-line-strong`, `--vg-fg`, `--vg-fg-2`, `--vg-fg-3`, `--vg-ink`, `--vg-ink-hover`, `--vg-on-ink`, `--vg-ink-soft`, `--vg-read`, `--vg-write`, `--vg-costly`, `--vg-ok`, `--vg-warn`, `--vg-fail`, each with its `-soft` partner |

A brand may add a private token for its own shadows (Overprint has `--vg-ink-2`, the second plate).

## Write a brand in 20 lines

Sentence first, then three decisions (type, colour logic, motion), then CSS. Only what differs:

```css
/* Tide — "A fishmonger that delivers by bike and says sorry in person." */
:root[data-brand="tide"] {
  --vg-font-display: Rockwell, "Roboto Slab", serif;
  --vg-radius: 2px;  --vg-border-w: 2px;
  --vg-dur-2: 160ms; --vg-press-scale: 0.95;
  --vg-bg: #eef4f6; --vg-surface: #ffffff; --vg-surface-2: #dde9ee;
  --vg-line: #b9cdd6; --vg-line-strong: #6f8c99;
  --vg-fg: #0c2530; --vg-fg-2: #2f4a56; --vg-fg-3: #48636f;
  --vg-ink: #0b5e7a; --vg-ink-hover: #084a61; --vg-on-ink: #ffffff; --vg-ink-soft: #d5ebf2;
  /* … tiers and outcomes, each with a -soft partner … */
}
:root[data-brand="tide"][data-theme="dark"] {
  --vg-bg: #08161c; --vg-surface: #0e2028; /* … every colour again … */
}
```

Then: add an entry to `brands` in `brand.js` (name, tagline, fonts, motion with its spring stiffness
and damping, logo), run `node themes/_sync.mjs` (it appends the spring curves, the dark block under
the `prefers-color-scheme` media query and the reduced-motion block), and run
`node --test tests/themes.test.mjs`. The test fails if any text pair is under 4.5:1, a control
boundary under 3:1, two tiers too close in colour, the two dark blocks differ, reduced motion is not
reset, or the metadata disagrees with the stylesheet. Or start from the editor in `docs/themes.html`.

No flash on load: put this in `<head>` before the stylesheets (as `board.html` does), then call
`initBrand()`:

```html
<script>
  (function () { var b = new URLSearchParams(location.search).get('brand') || localStorage.getItem('vg-brand');
    if (b && /^[a-z][a-z0-9-]*$/.test(b) && b !== 'base') { document.documentElement.dataset.brand = b;
      var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'themes/' + b + '.css';
      l.setAttribute('data-vg-brand', b); l.setAttribute('blocking', 'render'); document.head.appendChild(l); } })();
</script>
```

## `<vg-brand-switcher>`

| Prop | Type | Default | |
|---|---|---|---|
| `value` | String | the brand worn | Selected id. Reflected; follows `vg-brand-change` on document |
| `compact` | Boolean | false | One-line form for a toolbar |
| `label` | String | `Brand` | Accessible name of the group |
| `only` | Array | all brands | Ids to offer, in order |
| `manual` | Boolean | false | Emit only; the host applies the choice |

| Event | Detail | |
|---|---|---|
| `vg-brand-change` | `{ brand, previous, info }` | On the element, cancelable, not bubbling. Unless prevented (or `manual`), `setBrand()` then fires the same event name on `document` |

Method: `select(id)`. Keyboard: a radio group with one tab stop; arrows move and select (wrapping),
Home and End jump. Each option carries the mark, the name, a two-swatch chip (hidden from assistive
tech) and what the brand is; the change is announced politely.

## Limits (what a brand cannot reach today)

- Weights written inside components (`font: 600 …` on titles, 550 and 600 on labels): a brand cannot
  lighten them. Pick families that have a semibold, or accept bold (Didot, Menlo).
- Shadows on component frames: components draw frames with `border: var(--vg-border)` and no shadow.
  `--vg-raise-filter` on the host element is the outside-in substitute.
- `docs/docs.css` hard-codes weight 650 on page titles and does not read the heading knobs.
- Reduced motion beats every brand: each pack resets its own durations, distances and press.
