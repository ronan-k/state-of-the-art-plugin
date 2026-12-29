# Variations: ordinary interface elements, many ways

120 elements of an everyday app (buttons, fields, lists, messages, drawers, waiting states, an assistant that acts, whole page layouts), 986 versions that differ in form and motion, not in colour. The examples come from a team-workspace app ("Équipe") and their text is in French. Open `variations/index.html` to see them live, pick, and download the code; or take one version with `node tools/variations-get.mjs <section>/<element> <version>`. Index: [`../../components-variations.md`](../../components-variations.md).

## Data contract (`data/<section>.js`)

```js
export default {
  id: 'boutons', label: 'Boutons',
  items: [{
    id: 'principal', name: 'Bouton principal',
    spec: 'One sentence: what the inventory says today.',
    size: 's',              // s: many cards per row, m: 340px+, l: 480px+
    trigger: 'survole ou appuie', // optional: how to see the motion
    montre: ['survol .c'],       // optional: what « Une par une » does to each card (survol = hover, clic = click), [] = replay only
    variants: [
      { id: 'actuel', name: 'Comme décrit', idea: 'One sentence.', html: `…`, css: `…`, js(root) { …; return () => cleanup } },
      { id: 'encre', name: 'Encre', idea: '…', html: `…`, css: `…` },
    ],
  }],
};
```

- The FIRST variant is always `actuel`: the inventory followed to the letter (sizes, durations, curve).
- Then at least 6 variations, each a different idea: another shape, structure, place of the information or way of moving. Never the same thing with another radius or duration.
- `html` holds the element alone, with real French content from a team-workspace app (fiches, semaine, fournitures, proches). `css` is plain CSS with short class names. `js` is optional, receives the shadow root, and returns a cleanup when it starts timers.
- Each variant lives in its own shadow root and must work alone when copied: no imports, no kit parts, no images or fonts from elsewhere, no `:host`, `<script>` or inline handlers, no `document.querySelector` or `getElementById` (use `root.querySelector`), keyframes and classes local. The shadow root has `box-sizing: border-box`, inherited font and `color: var(--ink)` already.
- Colours are roles only, never a raw colour: `--accent --accent-ink --ink --muted --line --surface --sunken --alert --alert-ink --ok --warn`. Tints: `color-mix(in srgb, var(--accent) 12%, transparent)`. Radius: `var(--r)` unless the shape is the idea. Curve: `var(--ease)` or your own. Font: inherited. Any accent can be chosen by the owner, so never use `--accent` for small text: use `--ink`.
- Works in light and dark, with the keyboard (real `<button>`, `<input>`, visible focus), targets 44px or more, text 13px or more, contrast 4.5:1. Honour `prefers-reduced-motion`.
- An animation that plays on arrival plays once; the page has a Rejouer button that rebuilds the card. Loops only where waiting or listening is the subject.
- A layer (drawer, dialog, banner) lives inside its own card: `position: absolute` in a `position: relative` box with a fixed height, never `fixed` nor a modal `showModal()`.
- Interactions really work: a toggle toggles, a list ticks, an undo undoes.

Three ways in: a set (`ensembles.js`), twenty decisive elements one by one (`ESSENTIEL`, `#vite/1`: a pick leads to the next), or the list. Keys 1 to 9 pick a card.

`conseils.js` holds one advised variation per element and the reason, shown on its card. It is an opinion, not a user test. « Compléter avec les conseillées » (Mes choix) fills only what has no pick. A new element needs a line there and one in each set of `ensembles.js`.

The export is a folder (`export.js`): `LISEZ-MOI.md` (instructions for the session that works on the app, then one line per pick), `apercu.html` (every pick, live), `roles.css`, `commun.css`, and one html, css and js file per element. Each element's CSS sits in an `@scope` that stops at the next variation, so they can be nested. `node tools/variations-export.mjs` checks that every variation looks the same exported as in its preview, also inside an app whose stylesheet touches bare tags, and that no script moves the page when it starts.

After a change to a variation that follows a finger, `node tools/variations-gestes.mjs [--only section/element]` drags it with a mouse and with a real touch: it reports what does not move, what stays stuck to the pointer and what the page scroll interrupts. Measure on a quiet machine.
