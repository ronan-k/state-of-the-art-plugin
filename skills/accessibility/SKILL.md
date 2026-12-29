---
name: accessibility
description: "Use when a web interface must be usable by people with disabilities and meet WCAG 2.2 level AA, while building it or when fixing it for an audit or a contract (the level most laws, public tenders and B2B contracts point to): contrast, keyboard, focus, target size, labels, reflow, motion, authentication, status messages. Gives a build checklist grouped by what you are making, the native elements to use instead of hand-built widgets (dialog, popover, commands), and a release test. Not for a general usability audit (ux-challenge), visual identity (anti-slop-ui), form flow design (forms-ux) nor testing as users with constraints on real devices (persona-testing). Native mobile screens are covered only for target size."
---

Version 0.3 · Updated 2026-12-08 · Status: active · Next review: 2027-03-08

# Accessibility: WCAG 2.2 AA in practice

WCAG 2.2 is the current W3C Recommendation (October 2023, also published as ISO/IEC 40500:2025). Level **AA** is the usual legal and contractual target. Compared with 2.1 it adds 9 criteria (6 of them at A or AA, marked **new** below) and drops 4.1.1 Parsing.

Most laws still cite **2.1 AA** (the EU harmonised standard EN 301 549 until its 2.2-based revision is cited officially; the US rule for public bodies, with compliance dates in 2027 and 2028). 2.2 AA contains all of 2.1 AA, so building to 2.2 meets both. When a contract names a version, quote that one in the report. WCAG 3 is a draft and replaces nothing.

## Checklist by what you are building

### Colors and text
- Text contrast **4.5:1**; large text (about 24px, or 19px bold) **3:1**. (1.4.3)
- Icons, input borders, focus rings and other visuals needed to understand a control: **3:1** against what's next to them. (1.4.11)
- Never use color alone to carry meaning (red for errors needs an icon or text too). (1.4.1)
- Text zooms to **200%** without loss; layout works at **320 CSS px** wide without horizontal scrolling. (1.4.4, 1.4.10)
- Raising line height to 1.5, paragraph spacing to 2×, letter spacing to 0.12 and word spacing to 0.16 (relative to font size) breaks nothing. (1.4.12)
- Real text, not images of text. (1.4.5)

### Keyboard and focus
- Everything works with the keyboard alone, with no trap. (2.1.1, 2.1.2)
- Focus order follows meaning; focus is always **visible**. (2.4.3, 2.4.7)
- **New**: a focused element is never fully hidden behind a sticky header, footer or banner. (2.4.11)
- Getting focus or changing a field never triggers a change of context on its own (no auto-submit on select). (3.2.1, 3.2.2)
- A "skip to content" link or landmarks let users bypass repeated blocks. (2.4.1)
- Single-key shortcuts can be turned off or remapped. (2.1.4)
- In practice: show focus with `:focus-visible` (not on mouse clicks), and return focus where it came from when an overlay closes.

### Overlays: use the platform's, don't build them
Agents hand-build these from older examples (a `div` with `role="dialog"`, a scripted focus trap, a key listener for Escape), and that is where keyboard and screen-reader bugs come from. Don't write that plumbing. Either take the component from a maintained library that is tested with assistive technology (the ones `anti-slop-ui` builds from: Radix, Base UI and similar), or use the platform's own element, which now does the hard part:
- **Modal dialog**: `<dialog>` opened with `showModal()`. The page behind becomes inert, focus stays inside, Escape closes it and it sits above everything, with no script for any of that. You add: a heading that names it, a visible close button, `autofocus` on the right element, and focus back on the trigger at close.
- **Opening and closing without script**: a button with `commandfor` and `command` (in every major browser since December 2025).
- **Menus, popovers, tooltips**: the `popover` attribute gives light dismiss, Escape and the top layer, but **no role**: add the role and name the pattern needs. Follow the WAI-ARIA Authoring Practices for the keyboard behaviour inside (arrow keys in a menu), not for the plumbing above.
- **A custom-looking select or an auto-growing textarea**: style the native ones (`appearance: base-select` where supported, with the classic select as fallback; `field-sizing: content`) rather than rebuilding a listbox.
Check support for the newest of these before relying on it; each degrades to something usable.

### Pointer and touch
- **New**: targets at least **24×24 CSS px**, or spaced so a 24px circle around each doesn't touch another. (2.5.8) On phones, practitioners use **44px** minimum (Android guidance: 48dp); if an icon is smaller, enlarge its hit area, not the icon.
- **New**: anything done by dragging also works with single taps or clicks (for example up/down buttons to reorder). (2.5.7)
- Multi-finger or path gestures have a single-pointer alternative; actions fire on release, not press, or can be undone. (2.5.1, 2.5.2)
- A control's accessible name contains its visible label text. (2.5.3)

### Structure and semantics
- Headings, lists, tables and landmarks are real markup, not styled divs. (1.3.1)
- Every control has a name, role and state that assistive technology can read: **native elements first** (`button`, `a`, `label`, `table`), ARIA only to fill gaps; icon-only buttons get an `aria-label`; navigation uses real links, never clickable divs. (4.1.2)
- Page title describes the page; language is declared. (2.4.2, 3.1.1)
- Links make sense from their text (no lone "click here"). (2.4.4)
- Status messages ("Saved", "3 results", toasts, inline validation) are announced without moving focus: a polite `aria-live` region that exists in the page before the message is written into it. `ariaNotify()` does the same without a region in recent browsers (2026); feature-detect it and keep the region as the base. (4.1.3)
- Never disable browser zoom.
- Navigation and identical components stay consistent across pages; **new**: help (contact, chat, FAQ link) sits in the same place on every page. (3.2.3, 3.2.4, 3.2.6)

### Media and motion
- Images have text alternatives (empty alt for decoration). (1.1.1)
- Videos have captions; prerecorded video has audio description or a transcript. (1.2.x)
- Anything that moves, blinks or auto-updates for more than 5 seconds can be paused; nothing flashes more than 3 times per second. (2.2.2, 2.3.1)
- Honor the reduced-motion setting (see `ui-motion`).

### Forms and sign-in
- Labels or instructions on every input; errors identified in text with a fix suggested. (3.3.1, 3.3.2, 3.3.3)
- Personal-data fields declare their purpose (`autocomplete`). (1.3.5)
- **New**: no information asked twice in one process (3.3.7; how: `forms-ux`).
- **New**: sign-in requires no memory or puzzle test unless an alternative exists. Password managers, passkeys, email links, and paste (a whole one-time code into a split code field included) all pass. (3.3.8; field details: `forms-ux`)
- Submissions that are legal, financial, or that change or delete the user's stored data can be reviewed, corrected or reversed. (3.3.4)
- Time limits can be turned off or extended. (2.2.1)
- Form flow details: see `forms-ux`.

## Release test (30 minutes per key flow)
1. Do the flow with the **keyboard only**; watch focus at every step.
2. Do it with a **screen reader** (VoiceOver, TalkBack or NVDA).
3. Zoom to 200% and narrow the window to 320px.
4. Run an automated checker (axe-core, Lighthouse) in a real browser. With an agent: let it fix the findings one by one and **re-run the checker after every fix, rolling back any fix that adds a failure**. Automated tools catch only part of the problems (the leading checker's own vendor puts it at a little over half of issues by volume, and far fewer of the criteria); steps 1 to 3 stay mandatory.
5. Turn on reduced motion and check nothing essential disappears.

## Success criterion
Every key flow passes the five-step release test with no blocker, the automated checker reports zero contrast or missing-name errors, and no dialog, menu or popover has hand-written focus and keyboard plumbing where a native element or a maintained library component does the job.

## Out of scope
- Usability beyond access (feedback, empty states, error tone): see `ui-states-feedback`. Finding what users with constraints hit on a real device: `persona-testing`.
- Form flow design and validation timing: see `forms-ux`.
- Visual identity: see `anti-slop-ui`. A usability audit of an existing screen: `ux-challenge`.

## Found a mistake?

If something in this skill proves wrong, outdated or unclear in use, say so to the user and offer to prepare the fix as a pull request to https://github.com/ronan-k/state-of-the-art-plugin (how: `CONTRIBUTING.md` there). Send nothing without their yes, and nothing private from their project.
