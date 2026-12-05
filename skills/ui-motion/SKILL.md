---
name: ui-motion
description: Use whenever you add, tune or review animations and transitions inside an app or website (button press, hover, dropdown, popover, tooltip, modal, drawer, toast, list enter/exit, page transition, scroll or gesture motion), on web or Android. Gives the decision order practitioners use: should it animate at all, purpose, easing, duration, then the details (origin, interruptibility, reduced motion, performance) and a review checklist. Use it when someone says the UI "feels slow", "janky", "cheap" or "too animated". Not for standalone animated assets such as promo videos, animated logos or Lottie files (ai-motion-design) nor for choosing loading indicators (ui-states-feedback).
---

Version 0.2 · Updated 2026-12-05 · Status: active · Next review: 2027-03-05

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
- List enter: stagger 30–80 ms per item, never block interaction meanwhile.
- Hover effects only on devices that truly hover: `@media (hover: hover) and (pointer: fine)`.

## 6. Accessibility and performance
- **Reduced motion means fewer and gentler animations, not none**: keep opacity and color changes that aid understanding, remove movement, scaling, parallax (`prefers-reduced-motion`; Android "remove animations").
- Nothing auto-moves more than 5 s without a pause control; nothing flashes more than 3 times per second.
- Animate only `transform` and `opacity`; never `transition: all`; prefer CSS, then the Web Animations API, then JS libraries; keep animated blur under 20px; virtualize long animated lists.
- Match motion to the product's personality: crisp and fast for a work tool, softer for a playful one, and the same few curves everywhere (store them as tokens, see `design-md`).

## 7. Review checklist
`transition: all` → list properties · `scale(0)` entry → 0.95 + opacity · ease-in on UI → ease-out or custom curve · popover from center → trigger origin · animation on a keyboard action → remove · UI animation over 300 ms → 150–250 ms · hover without the media query → gate it · keyframes on rapid triggers → transitions · same enter/exit speed → faster exit · everything appearing at once → short stagger.
Check in slow motion (2–5× duration or the DevTools animation panel), frame by frame, on a real phone, and again the next day with fresh eyes.

## Success criterion
Every animation has a purpose and passes the review checklist, none on keyboard actions, the app stays fully usable with reduced motion, and a profile shows no layout-triggering animations.

## Out of scope
- Motion-graphics videos and promos: `ai-motion-design`.
- Which loading indicator to show: `ui-states-feedback`.
- Deep, component-by-component animation work: if the "emil" plugin is installed, its `animate`, `choreograph`, `gestures` and `review-animations` skills go further.

