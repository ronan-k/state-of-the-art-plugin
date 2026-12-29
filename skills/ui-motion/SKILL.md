---
name: ui-motion
description: "Use whenever you add, tune or review animations and transitions inside an app or website (button press, hover, dropdown, popover, tooltip, modal, drawer, toast, list enter/exit, page transition, scroll or gesture motion), on web or Android. Gives the decision order practitioners use: should it animate at all, purpose, easing, duration, then the details (origin, interruptibility, reduced motion, performance), the lightest tool that does the job (CSS, view transitions, scroll-driven animations, Motion, GSAP, Rive) and a review checklist, with a companion method for \"cinematic\" scroll-storytelling pages. Use it when someone says the animations feel \"slow\", \"janky\", \"cheap\" or \"too much\". Not for producing standalone animated assets such as promo videos or animated logos (ai-motion-design), choosing loading indicators (ui-states-feedback) nor measuring latency and jank (persona-testing)."
---

Version 0.5 · Updated 2026-12-19 · Status: active · Next review: 2027-03-08

# Motion in interfaces

Motion is the part of polish people feel without seeing. Done well, the app feels fast and physical; done badly, every animation is a small delay. Decide in this order, because each step can end with "don't animate".

## 1. Should it animate at all? (frequency first)
| How often a user sees it | Decision |
|---|---|
| Hundreds of times a day (keyboard shortcuts, command palette) | **No animation** |
| Tens of times a day (hover, list navigation) | Remove or make it tiny |
| Occasionally (modal, drawer, toast) | Standard animation |
| Rarely (onboarding, success moment) | Room for delight |
Never animate actions started from the keyboard: they repeat constantly and motion makes them feel laggy.

## 2. What is it for?
Valid purposes: **feedback** (a press is heard), **state change** (a button morphs into its new state), **spatial continuity** (a toast leaves the way it came, so swiping it feels natural), **avoiding jarring jumps** (things appearing with no transition feel broken), **explaining** (marketing). "Looks cool" on something seen often is not a purpose.

## 3. Easing
- Entering or exiting: **ease-out** (fast start, feels responsive).
- Moving or morphing on screen: **ease-in-out**. Hover and color changes: **ease**. Constant motion (marquee, progress): **linear**.
- **Avoid ease-in for UI**: it delays the very first frames, exactly when the user is watching, so it feels slower at the same duration.
- Built-in CSS curves are weak; use stronger custom curves as tokens, for example ease-out `cubic-bezier(0.23, 1, 0.32, 1)`, ease-in-out `cubic-bezier(0.77, 0, 0.175, 1)`, drawer `cubic-bezier(0.32, 0.72, 0, 1)`.
- Springs for drags, gestures and anything that may be interrupted: they keep velocity. Keep bounce subtle (0.1–0.3) and rare in work tools.
- A spring without a library: the CSS `linear()` easing function approximates a spring or bounce curve from many stops. Generate the stops with a tool, store the curve as a token, always set a duration (the function has none of its own), declare a plain ease-out first as the fallback, and keep overshoot off `opacity` (it flickers).
- Android (Material 3 Expressive): motion is spring-based and comes as theme tokens, in two families, **spatial** (position, size, shape: may overshoot) and **effects** (color, opacity: never overshoot), each in fast, default and slow. Use the tokens of the motion scheme instead of hand-set durations: in Compose, `MaterialTheme.motionScheme.fastSpatialSpec()`, `defaultEffectsSpec()` and their siblings.

## 4. Duration
| Element | Duration |
|---|---|
| Press feedback | 100–160 ms |
| Tooltip, small popover | 125–200 ms |
| Dropdown, select | 150–250 ms |
| Modal, drawer, sheet | 200–500 ms |
Keep UI animations **under 300 ms** except modals, drawers, sheets and toasts. Exits are faster than entrances. Slow where the user is deciding (hold-to-delete), fast where the system responds. A faster spinner makes loading feel faster.

## 5. Details that compound
- Pressable elements scale slightly on press (about 0.97).
- Never enter from `scale(0)`: start around 0.9–0.95 with opacity.
- Popovers and dropdowns grow **from their trigger** (`transform-origin` at the trigger); modals stay centered.
- Tooltips: delay the first one, then open neighbours instantly with no animation.
- Use **CSS transitions** (interruptible, retarget mid-way) rather than keyframes for anything triggered rapidly (toasts, toggles).
- When a crossfade looks like two objects overlapping, a small blur (about 2px) during the transition merges them.
- List enter: stagger 30–80 ms per item, never block interaction meanwhile. In CSS the delay can come from the element's position, `calc(sibling-index() * 50ms)`, with no script (in every major browser since August 2026; older ones simply show no stagger).
- Hover effects only on devices that truly hover: `@media (hover: hover) and (pointer: fine)`.

## 6. Accessibility and performance
- **Reduced motion means fewer and gentler animations, not none**: keep opacity and color changes that aid understanding, remove movement, scaling, parallax (`prefers-reduced-motion`; Android "remove animations").
- Pause and flash limits are WCAG criteria: see `accessibility` (Media and motion).
- Animate only `transform` and `opacity`; never `transition: all`; prefer CSS, then the Web Animations API, then JS libraries; keep animated blur under 20px; virtualize long animated lists.
- Match motion to the product's personality: crisp and fast for a work tool, softer for a playful one, and the same few curves everywhere (store them as tokens, see `design-md`).

## 7. Pick the lightest tool that does it
Agents reach for a JavaScript library out of habit, from training data older than the platform. Go down this list and stop at the first that fits:
1. **CSS transitions and keyframes**: state changes, hover, press, enter and exit (`@starting-style` gives an entry transition to an element that just appeared).
2. **View transitions**: one state or page morphing into another (list to detail, tab change, route change). Same-document view transitions are in every major browser since October 2025; name the elements that should travel, leave the rest to the default crossfade, and keep it under the durations above. Between two separate pages of a multi-page site they still don't run in Firefox (December 2026): treat them there as an enhancement.
3. **Scroll-driven animations** (`animation-timeline: scroll()` or `view()`): progress bars, reveal on entry, parallax, run off the main thread with no scroll listener. In every major browser since late October 2026: wrap them in `@supports` so older browsers get the static page.
4. **Motion** (the library formerly called Framer Motion): layout animation, gestures, springs with velocity, exit animations in React or Vue.
5. **GSAP**: long sequenced timelines, pinning and scrubbing, text splitting, SVG morphing. Free of charge including every plugin since 2025, under GSAP's own licence (not open source). Ordinary sites and apps, commercial ones included, are allowed; what it excludes is using GSAP inside a visual, no-code animation builder that competes with its owner's.
6. **Rive** (or Lottie for playback only): an asset with its own states, such as a mascot or an agent's presence indicator, driven by inputs from the app. This skill covers wiring it to the UI's states, not drawing the asset.

Whatever the tool, the decisions in sections 1 to 6 don't change. If the library's own agent skill is installed (Motion publishes a skill and an MCP server, GSAP a set of skills), use it for API details instead of memory. Animating to an automatic height in pure CSS (`interpolate-size`) is still Chromium-only: enhancement, not a base. Sources of real motion to study, and these tools, are in [`resources.md`](resources.md). For a page whose story is told by scrolling, read [`cinematic-scroll.md`](cinematic-scroll.md).

## 8. Review checklist
`transition: all` → list properties · `scale(0)` entry → 0.95 + opacity · ease-in on UI → ease-out or custom curve · popover from center → trigger origin · animation on a keyboard action → remove · UI animation over 300 ms → 150–250 ms · hover without the media query → gate it · keyframes on rapid triggers → transitions · same enter/exit speed → faster exit · everything appearing at once → short stagger.
Check in slow motion (2–5× duration or the DevTools animation panel), frame by frame, on a real phone, and again the next day with fresh eyes.

## Success criterion
Every animation has a purpose and passes the review checklist, none on keyboard actions, the app stays fully usable with reduced motion, and a profile shows no layout-triggering animations.

## Out of scope
- Motion-graphics videos and promos: `ai-motion-design`. A click-through site that explains a system's design scene by scene: `story-explainer`.
- Measuring responsiveness and jank on a device: `persona-testing`. WCAG limits on motion: `accessibility`. Storing curves and durations as tokens: `design-md`.
- Which loading indicator to show: `ui-states-feedback`. What an agent's working states should communicate: `agent-ux`. Motion that shows a user's words becoming actions (per-brand choreographies, moods that change tempo, an Undo that plays the motion backward, a reduced-motion form for each): `agent-ux/components-motion.md`, with working code in `agent-ux/components/kinetic/`.
- Deep, component-by-component animation work: if the "emil" plugin is installed, its `animate`, `choreograph`, `gestures` and `review-animations` skills go further.

## Found a mistake?

If something in this skill proves wrong, outdated or unclear in use, say so to the user and offer to prepare the fix as a pull request to https://github.com/ronan-k/state-of-the-art-plugin (how: `CONTRIBUTING.md` there). Send nothing without their yes, and nothing private from their project.
