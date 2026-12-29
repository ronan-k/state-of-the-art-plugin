# Motion

Small motion primitives for interfaces where an agent acts. Motion here only ever shows a change of
state: something opened, a value changed, an item arrived, left or moved. Nothing loops, nothing decorates.

```html
<link rel="stylesheet" href="tokens/tokens.css">
<link rel="stylesheet" href="motion/motion.css">   <!-- extra tokens, .vg-pressable, view-transition timing -->
<script type="module" src="motion/index.js"></script>
```

`motion.css` is an enhancement: without it the components fall back to `--vg-ease-out` and `--vg-dur-*`.

| File | What it is |
|---|---|
| `spring.js` | DOM-free maths: spring solver, `springLinear`, presets, follower, `stagger`, `interpolate`, `clamp`, `lerp` |
| `collapse.js` | `<vg-collapse>` |
| `swap.js` | `<vg-swap>` |
| `number.js` | `<vg-number>` |
| `presence-list.js` | `<vg-presence-list>` |
| `stream-text.js` | `<vg-stream-text>` |
| `reveal.js` | `<vg-reveal>` |
| `motion-lab.js` | `<vg-motion-lab>` (docs and development tool) |
| `view-transition.js` | `transition()`, `morph()`, `nameForTransition()` |
| `press.js`, `motion.css` | `.vg-pressable` utility (document) and `pressStyles` (shadow roots) |
| `_util.js` | DOM helpers the core lacks: token readers, `motionOff`, `play`, slow-motion and reduced-motion switches |
| `_flip.js`, `_number.js`, `_words.js` | Pure logic behind the list, the number and the stream; tested |
| `_gen-tokens.mjs` | `node motion/_gen-tokens.mjs` prints the spring tokens of `motion.css` from the solver |
| `_probe.html` | Browser checks of the real components (open it; results on the page and in the console) |

## Rules

| What changes | Duration | Easing |
|---|---|---|
| Press | `--vg-dur-1` (120 ms) | `--vg-ease-out` |
| One state replaces another | out `--vg-dur-1`, in `--vg-spring-snappy-dur` (227 ms) | snappy spring on position, ease-out on opacity |
| A number changes | at most `--vg-dur-3` (320 ms) in total | snappy spring |
| Content opens or closes | `--vg-dur-2` (200 ms) | `--vg-ease-out` |
| An item joins a list | `--vg-dur-2`, staggered by `--vg-stagger-step`, capped at `--vg-stagger-max` | `--vg-ease-out` |
| An item leaves a list | `--vg-dur-1` | `--vg-ease-out` |
| Items change place | `--vg-spring-gentle-dur` (308 ms) | gentle spring |
| Streamed words appear | `--vg-dur-2` each | `--vg-ease-out`, opacity only |
| One view becomes another | `--vg-dur-3` | `--vg-ease-in-out` |
| Content scrolls into view | `--vg-dur-3`, once | `--vg-ease-out` |

How this squares with DESIGN.md ("120 / 200 / 320 ms", "no bouncing"):

- **Fixed curves** (`--vg-ease-out`, `--vg-ease-in-out`) run for 120, 200 or 320 ms.
- **Springs settle by physics**, so they are not given a duration. Two numbers describe one: the *perceptual
  duration* (time to cover 95% of the travel: 96 / 159 / 105 ms for snappy, gentle, firm) and the *settle time*
  (value stays within 0.1% of the target: 227 / 308 / 219 ms). The `-dur` token holds the settle time, and the
  320 ms ceiling applies to it. A test fails if a preset settles later.
- **No bouncing** means an overshoot of 2% at most for the UI presets (snappy 0.6%, gentle 0, firm 0).
- **Overshoot is a brand knob.** `--vg-brand-overshoot` (about 14% overshoot, settles in 284 ms) is the only
  curve that bounces. It is off by default: `--vg-spring-playful` resolves to the gentle curve. A brand pack
  opts in with `--vg-spring-playful: var(--vg-brand-overshoot); --vg-spring-playful-dur: var(--vg-brand-overshoot-dur)`,
  or a host sets `data-overshoot` on `:root` or a subtree. No component uses it.
- **Groups**: the stagger is capped at 120 ms, so the last item of a group that joins a list has landed by
  320 ms. Only `vg-reveal` (content scrolled into view, nobody waiting) may end later: 320 + 120 ms.

Never animated: layout properties (the grid row of a collapse is the one exception), opacity on a spring,
anything on a loop, the first paint, scrolling. Content is never hidden waiting for a script.

## Reduced motion and slow motion

Timing has one source: the tokens. A component never asks "is reduced motion on?" in a second place; it reads
its duration token, and `0` means "do not move" (`motionOff(el)`).

| Switch | How | Effect |
|---|---|---|
| System preference | `prefers-reduced-motion: reduce` | `tokens.css` zeroes `--vg-dur-*`; `motion.css` zeroes spring durations, stagger and distances |
| Simulated preference | `data-reduce-motion` on `:root` or any subtree, or `setReducedMotion(true)` | Same tokens set to 0 with `!important`; inherits into shadow roots |
| Slow motion | `setMotionSpeed(0.25)` or the lab | Duration tokens overridden inline on `:root` (×4); `setMotionSpeed(1)` removes the override |

With motion off: collapse and swap switch at once, `vg-number` sets the value, `vg-presence-list` defers nothing
(the DOM is exactly what the host made it), `vg-stream-text` appends plain text with no spans, `vg-reveal` never
hides anything, `transition()` calls the update plainly. This is "instant", stricter than "gentler": the kit
conventions put reduced motion in the tokens, and a token at 0 leaves no fade either.

## Platform features and how each degrades

| Feature | Used for | Without it |
|---|---|---|
| CSS transitions, Web Animations API | everything | WAAPI missing: `play()` returns null and the change is instant |
| `grid-template-rows: 0fr → 1fr` transition | `vg-collapse` | The row opens without a transition; content, inertness and ARIA are the same |
| `linear()` easing | spring tokens | `@supports` leaves the `cubic-bezier` fallback declared first in `motion.css`; in JS an easing the engine rejects is retried with `--vg-ease-out` |
| `inert` | closed collapse, leaving list items | `visibility: hidden` (collapse) and `aria-hidden` + `pointer-events: none` (list) still apply |
| View Transitions (`document.startViewTransition`) | `transition()`, `morph()` | The update runs as a plain call; `finished` still resolves |
| View transition `types`, `view-transition-class` | optional styling hooks | The object form throwing is caught and the callback form used; the class rule is simply dropped |
| `IntersectionObserver` | `vg-reveal` | Content stays visible, no enter |
| `ResizeObserver` | `vg-presence-list` position cache | Positions are measured at each mutation only |
| `Intl.Segmenter` | word splitting for scripts without spaces | The run fades in as one token |
| `overflow: clip` | rolling digits | `overflow: hidden` declared before it |

Not used on purpose: `@starting-style` and scroll-driven animations. Enter transitions here are started by the
component that inserted the node (Web Animations), which also works for nodes the host inserts into a list, and
`vg-reveal` needs "once, and never hidden if scripting fails", which `IntersectionObserver` gives with no
fallback branch. `supports` in `_util.js` reports `linear`, `viewTransitions`, `startingStyle` and
`scrollTimeline` for hosts that want them.

## Tokens (`motion.css`)

| Token | Value | For |
|---|---|---|
| `--vg-spring-snappy`, `--vg-spring-snappy-dur` | `linear(…)`, 227 ms | Position of a state that swaps in, rolling digits. 0.6% overshoot |
| `--vg-spring-gentle`, `--vg-spring-gentle-dur` | `linear(…)`, 308 ms | List items moving. Critically damped, no overshoot |
| `--vg-spring-firm`, `--vg-spring-firm-dur` | `linear(…)`, 219 ms | Panels and sheets a host builds. No overshoot. Not used by a motion component |
| `--vg-spring-playful`, `--vg-spring-playful-dur` | `var(--vg-spring-gentle)`, `var(--vg-spring-gentle-dur)` | Same names as before; by default the gentle curve, no overshoot. Points at the brand knob only after opt-in |
| `--vg-brand-overshoot`, `--vg-brand-overshoot-dur` | `linear(…)`, 284 ms | Brand knob. 13.6% overshoot, inside the 320 ms ceiling. Off by default, no component uses it |
| `--vg-stagger-step`, `--vg-stagger-max` | 40 ms, 120 ms | Delay per item, cap on the whole group (was 200 ms: 200 + 120 keeps a joining group inside 320 ms) |
| `--vg-enter-distance`, `--vg-exit-distance`, `--vg-swap-distance` | 8px, 4px, 6px | Travel of entering, leaving and swapping elements |
| `--vg-press-scale` | 0.97 | Scale while pressed |

A `linear()` curve has no duration of its own: always pair `--vg-spring-x` with `--vg-spring-x-dur`. Keep springs
off `opacity`. The curves are generated (`node motion/_gen-tokens.mjs`) and a test fails if `motion.css` drifts
from the solver.

## `spring.js`

| Export | Signature | Notes |
|---|---|---|
| `springLinear` | `(preset \| { stiffness, damping, mass, velocity }, { restDelta, tolerance, maxPoints }?) → { css, durationMs, overshoot, points }` | `css` is `linear(0, v t%, …, 1)`; stops are picked by error (default 0.4% of the travel), at most 32 |
| `spring` | `(config) → { position(tSeconds), velocity(tSeconds) }` | Closed form, 0 → 1, all three damping regimes |
| `settle` | `(config, { restDelta = 0.001 }?) → { durationMs, overshoot }` | Last moment the spring is further than `restDelta` from 1 |
| `PRESETS`, `UI_PRESETS` | `snappy`, `gentle`, `firm`, and `playful` | `UI_PRESETS` excludes `playful`, the overshooting brand preset (stiffness 2000, damping 48; was 600 / 22, which rang for 622 ms) |
| `dampingRatio` | `(config) → number` | < 1 oscillates |
| `createFollower` | `({ value, target, velocity, stiffness = 300, precision }?) → follower` | `set(target)` keeps velocity, `step(dtMs)` is exact for any frame length, `jump(v)`, `done` |
| `stagger` | `(index, { step = 40, max = 200 }?) → ms` | Never exceeds `max` |
| `interpolate` | `(v, input[], output[], { clamp = true, ease }?) → number` | Several stops allowed |
| `clamp`, `lerp` | `(v, min = 0, max = 1)`, `(a, b, t)` | |
| `cubicBezier`, `parseEasing`, `parseLinear` | | Evaluate CSS easings in JS (used by the lab) |

## `<vg-collapse>`

Animated disclosure of content of unknown height. Interruptible: it is a CSS transition, so a second toggle turns
around from where it is. Siblings are pushed by the natural flow only.

| Prop | Type | Default | |
|---|---|---|---|
| `open` | Boolean | false | Shown when true. Reflected |
| `manual` | Boolean | false | Do not wire `aria-controls` buttons; the host sets `open` |

| Event | Detail | |
|---|---|---|
| `vg-toggle` | `{ open }` | Cancelable. Fired by `toggle()` and by controller clicks, before the change |

| Slot | |
|---|---|
| default | The content |

Methods: `toggle(force?)`; property `controllers` (the buttons that name it).

Keyboard: none of its own. Any `<button aria-controls="id">` in the same document or shadow root toggles it with
Enter or Space and gets `aria-expanded`. Closed content is `inert` and `visibility: hidden`: not focusable, not
read. Give the element an `id` (one is generated if missing, but a button needs to know it).

## `<vg-swap>`

Swaps between states of a small piece of UI. All states share one grid cell, so the box is as large as the
largest state and never changes size.

| Prop | Type | Default | |
|---|---|---|---|
| `value` | String | `''` | Shows the child whose `data-value` equals it; empty shows the first child |
| `effect` | String | `slide` | `slide` or `fade` |

| Slot | |
|---|---|
| default | The states, each with `data-value` |

CSS: `--vg-swap-justify` (`start` by default; `center` inside a button).
Events: none.

Keyboard: none. It announces nothing: hidden states are `visibility: hidden`, and a host that needs
the change spoken calls `announce()` itself (the visible label of a button changing is not announced by itself).

## `<vg-number>`

A number that changes in front of the user.

| Prop | Type | Default | |
|---|---|---|---|
| `value` | Number | 0 | Percent takes a ratio (0.42 → 42 %) |
| `format` | String | `decimal` | `decimal`, `currency`, `percent`, `compact` |
| `currency` | String | `EUR` | ISO code |
| `compact` | Boolean | false | Compact notation with any format |
| `locale` | String | kit locale | BCP 47. Empty: `<html data-vg-locale>`, else `<html lang>`, else the browser's |
| `digits` | String | format default | Maximum fraction digits |
| `min-digits` | String | format default | Minimum fraction digits (set it in count mode so the width holds) |
| `mode` | String | `roll` | `roll`: changed digits roll, up when the number grows. `count`: runs through the values in between |

Property `text`: the formatted value. Events, slots, keyboard: none.

Accessibility: the formatted value is a text node, updated in the same task as the prop; the animated digits are
`aria-hidden`. It is not a live region: wrap it in one, or call `announce()`, if a change must be spoken.
Timing: each digit takes `--vg-spring-snappy-dur`, units first, the whole roll inside `--vg-dur-3`.

## `<vg-presence-list>`

Enter, exit and FLIP reorder for any children. Drive it with plain DOM calls (`append`, `remove`, `insertBefore`).

| Prop | Type | Default | |
|---|---|---|---|
| `initial` | Boolean | false | Also play the enter for children present at connect |

| Event | Detail | |
|---|---|---|
| `vg-exited` | `{ element }` | A removed child has finished its exit and left the DOM |

| Slot | |
|---|---|
| default | The items |

Property `items`: the children that are really members (excludes those playing their exit).
CSS: the host is a one-column grid with `gap: var(--vg-presence-gap, var(--vg-s-4))` and `position: relative`;
restyle it from outside.

Accessibility: a leaving child is `inert` and `aria-hidden` at once. The component sets no role: add
`role="list"` and `role="listitem"` yourself when it is a list. If focus was inside a removed child, move it
before removing (the browser drops it otherwise, as with any removal).
Notes: a leaving child is put back out of flow (absolute, at its last position) for `--vg-dur-1`, then removed;
its inline style is restored. The list's own height changes at once, so what follows the list moves without a
transition (layout is not animated). Re-adding a child during its exit makes it a member again.

## `<vg-stream-text>`

Appearing text for streamed tokens. **For short status lines and plain-text answers.** Markdown streaming, code
blocks and citations belong to `chat/`.

| Prop | Type | Default | |
|---|---|---|---|
| `text` | String | `''` | The whole text so far. A longer text that starts with the current one appends the difference; anything else starts over |
| `settled` | Boolean | false | The stream has ended: spans are folded into one text node. Reflected |

| Event | Detail | |
|---|---|---|
| `vg-settled` | `{ text }` | Fired when `settled` becomes true |

| Slot | |
|---|---|
| `empty` | Shown while there is no text |

Methods: `append(chunk)`, `reset()`.
Behaviour: chunks are batched per animation frame; each word is a span that fades in once over `--vg-dur-2`;
whitespace is kept as written (`white-space: pre-wrap`); words that have finished fading are folded back into
text on the next frame, so the DOM holds only the last few frames' spans. Text is inserted as text nodes: markup
in a token is shown, never parsed. Text present when the element connects does not fade.

Accessibility: the host has `aria-busy="true"` while streaming. It is not a live region (streaming text must not be
one); announce the settled text from `vg-settled` if it should be spoken.

## `<vg-reveal>`

One-time enter for content coming into view. Progressive enhancement: content is visible by default and is
hidden-then-revealed only when `IntersectionObserver` has reported that it is not on screen yet and motion is
on. No scroll listeners, no scroll-jacking. Elements revealed in the same observer report are staggered (capped).

| Prop | Type | Default | |
|---|---|---|---|
| `revealed` | Boolean | false | Set by the component once shown; set it yourself to opt an element out |

| Event | Detail | |
|---|---|---|
| `vg-reveal` | `{}` | The enter started |

| Slot | |
|---|---|
| default | The content |

Known limit: content waiting below the fold has `opacity: 0` until it is scrolled to, so a full-page capture
tool that does not scroll shows it blank. Printing is covered (`@media print`).

## `.vg-pressable` and `pressStyles`

A CSS utility in `motion.css`, not an element. Put it on a real `<button>` or `<a>`.

| Part | |
|---|---|
| Press | `transform: scale(var(--vg-press-scale))` while `:active`, `--vg-dur-1` |
| Hover | `background-color: var(--vg-press-hover, var(--vg-surface-2))`, only under `(hover: hover) and (pointer: fine)` |
| Disabled | `:disabled` and `[aria-disabled="true"]` get neither |

Inside a shadow root: `import { pressStyles } from './motion/press.js'` and add it to `static styles`.

## `view-transition.js`

| Export | Signature | |
|---|---|---|
| `transition` | `(update, { name, types }?) → { finished, ready, animated, skip() }` | Wraps `document.startViewTransition`. Plain call when unsupported or motion is off. `name` is set as `data-vg-transition` on `:root` for the length of the transition |
| `morph` | `(from, to, update, opts?) → same` | `from` and `to` (element or function evaluated after `update`) share one `view-transition-name` for one transition; removed afterwards |
| `nameForTransition` | `(el, name?, { className }?) → cleanup` | Sets `view-transition-name` (and `view-transition-class: vg-morph`); the cleanup restores what was there |

Timing is in `motion.css`: groups use `--vg-dur-3` with `--vg-ease-in-out`, the crossfade `--vg-dur-2`.
Move focus yourself after `ready`: to the new view on open, back to the opener on close.

## `<vg-motion-lab>`

Docs and development tool.

| Prop | Type | Default | |
|---|---|---|---|
| `curve` | String | `snappy` | `snappy`, `gentle`, `firm`, `playful` (shown as "Overshoot", the brand knob), `ease-out`, `ease-in-out`. Reflected |

| Event | Detail | |
|---|---|---|
| `vg-curve-change` | `{ curve }` | A curve was picked |
| `vg-motion-settings` | `{ speed, reduced }` | On `:root`, from `setMotionSpeed` / `setReducedMotion` |

Method: `play()`.

Keyboard: the curves and the speeds are native radio groups (Tab to the group, arrow keys to choose); "Reduced
motion" is a native checkbox (Space); Play is a button.
The two page switches are global: speed overrides the duration tokens on `:root`, "Reduced motion" sets
`data-reduce-motion` on `:root`. When the system already asks for reduced motion the checkbox is checked and
disabled.

## Tests

```
node --test tests/motion.test.mjs
```

Spring (settles at 1, overshoot per preset, duration against damping, `linear()` format and accuracy, the tokens
in `motion.css`), follower (convergence, frame-rate independence, interruption), stagger cap, number formatting
and rolling-digit plan, FLIP delta maths, word splitting (whitespace, unicode, scripts without spaces).
