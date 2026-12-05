---
name: accessibility
description: Use whenever you build, review or fix a web or app interface that real people will use, so people with disabilities can use it and it meets WCAG 2.2 level AA (the level most laws, public tenders and B2B contracts point to): contrast, keyboard, focus, target size, labels, reflow, motion, authentication, status messages. Gives a build checklist grouped by what you are making and a release test. Not for general usability or visual identity (see ui-states-feedback and anti-slop-ui) nor for form flow design (see forms-ux).
---

Version 0.2 · Updated 2026-12-05 · Status: active · Next review: 2027-03-05

# Accessibility: WCAG 2.2 AA in practice

WCAG 2.2 is the current W3C Recommendation (October 2023). Level **AA** is the usual legal and contractual target. Compared with 2.1 it adds 9 criteria (6 of them at A or AA, marked **new** below) and drops 4.1.1 Parsing.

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
- In practice: show focus with `:focus-visible` (not on mouse clicks), manage focus in dialogs and menus following the WAI-ARIA Authoring Practices patterns, and return focus where it came from on close.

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
- Status messages ("Saved", "3 results", toasts, inline validation) are announced without moving focus (polite `aria-live`). (4.1.3)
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
- **New**: never ask for the same information twice in one process; prefill or offer it. (3.3.7)
- **New**: sign-in requires no memory or puzzle test unless an alternative exists. Allowing paste and password managers, passkeys or email links all pass; **never block paste**. (3.3.8)
- Legal, financial or data-deleting submissions can be reviewed, corrected or reversed. (3.3.4)
- Time limits can be turned off or extended. (2.2.1)
- Form flow details: see `forms-ux`.

## Release test (30 minutes per key flow)
1. Do the flow with the **keyboard only**; watch focus at every step.
2. Do it with a **screen reader** (VoiceOver, TalkBack or NVDA).
3. Zoom to 200% and narrow the window to 320px.
4. Run an automated checker (axe-core, Lighthouse) in a real browser. With an agent: let it fix the findings one by one and **re-run the checker after every fix, rolling back any fix that adds a failure**. Automated tools catch only part of the problems; steps 1 to 3 stay mandatory.
5. Turn on reduced motion and check nothing essential disappears.

## Success criterion
Every key flow passes the five-step release test with no blocker, and the automated checker reports zero contrast or missing-name errors.

## Out of scope
- Usability beyond access (feedback, empty states, error tone): see `ui-states-feedback`.
- Form flow design and validation timing: see `forms-ux`.
- Visual identity: see `anti-slop-ui`. A usability audit of an existing screen: the installed `ux-challenge` skill.

