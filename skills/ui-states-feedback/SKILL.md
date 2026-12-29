---
name: ui-states-feedback
description: "Use whenever you build or polish a screen or component and need it to feel solid in every situation, not just the happy path: loading (spinner, skeleton, progress, show-delay), empty states, errors, offline, optimistic updates, undo, worst-case real data (long names, zero items, huge counts). Reach for it when a user says the app \"feels unfinished\", \"breaks with real data\", \"flickers\", or asks to \"add loading/empty/error states\", even if they don't name it. Not for visual identity (anti-slop-ui), animation timing (ui-motion), form validation flow (forms-ux), accessibility compliance (accessibility), auditing the usability of an existing screen (ux-challenge) nor writing automated tests for these states (e2e-testing)."
---

Version 0.5 · Updated 2026-12-19 · Status: active · Next review: 2027-03-08

# Interface states and feedback

Demo data and the happy path make every component look finished. Real users meet the other states: slow networks, nothing yet, too much, errors, a name three times longer than the mock. These states are where an app feels solid or broken, so design them on purpose.

## 1. Build a state gallery first
Before polishing a component, render **every state side by side** on a temporary dev-only page (or story), fed by mock data through the same props or API stub the real app uses, with a switcher:
**loading · empty (first use) · empty (no results) · sparse · typical · dense · error · offline · permission missing · success · disabled**.
Then add a **"worst case" data toggle** with plausible extremes: very long names and emails, one-letter names, missing avatar or optional fields, a count of exactly 1 ("1 members" bugs), 0 and 12,840 items, translated labels, emoji and non-Latin text, the longest value the database column accepts.
Why: you can only fix what you can see at once, and agents (and people) otherwise test with flattering data. Report what breaks before fixing it, because some breaks are design decisions (truncate or wrap?).

## 2. Feedback after an action
- Acknowledge every action **immediately** (within about 0.1 s): pressed state, inline change, or **optimistic update** when success is likely, reconciled with the server, rolled back with an error or Undo on failure.
- Loading buttons keep their label and add an indicator; the button disables only once the request is in flight.
- Choose the waiting pattern by duration:

| Expected wait | Show |
|---|---|
| Under about 1 s | Nothing extra |
| 1 to 10 s, one module | Spinner on that module with a short label ("Loading comments…") |
| 1 to 10 s, full page | **Skeleton that mirrors the final layout exactly** (no layout shift when content arrives) |
| Over 10 s, or a process (upload, import, export) | Percent-done or "Step 2 of 4", with a rough time estimate |

- **Avoid flicker**: show a spinner or skeleton only after a short delay (about 150–300 ms) and keep it visible a minimum time (about 300–500 ms) once shown.
- Processing labels end with an ellipsis ("Saving…"). No static "Loading…" text, no "don't click twice" warnings: show that the first click was accepted and make the request idempotent.

## 3. Empty states
- Never a blank area: users can't tell "loading" from "nothing" from "broken". Never show "No results" before loading has finished.
- No results: say so and how to widen the search or filter.
- First use: say what will appear here and offer a **direct action** to create the first item (optionally demo data).
- **No dead ends**: every screen offers a next step or a way back.
- **Offline**: keep showing the last data with a visible, quiet "offline" mark; for each action, either queue it and say so, or disable it with the reason. Which writes may be queued is a data decision: see the write strategies in `android-offline-first`.

## 4. Errors (any error, not only forms)
- Next to the source, with icon + color + text (never color alone), styled by severity.
- Plain words, precise about what happened, then **how to fix it**, ideally as a button ("Generate a new key"). Keep everything the user entered. No blame ("invalid", "you forgot"), no codes, no puns.
- Problems the user can't fix (outage, no permission) get their own page or panel that says what to do next.

## 5. Control and recovery
- Prefer **Undo** to "Are you sure?". Keep confirmations for irreversible, costly actions and name the consequence on the button ("Delete 3 invoices").
- Prefer **inline, direct editing** to blocking full-screen dialogs where possible: users keep their context.
- Warn before leaving with unsaved changes. Back/Forward and refresh restore the state (keep filters, tabs and pagination in the URL).

## 6. Heuristic pass (each key screen)
Once the states exist, run `ux-challenge` on each key screen with the Nielsen heuristics only (`frameworks: nielsen`), and fix every Critical and Major finding. The heuristics and their checks live in that skill; they are not repeated here.

## Working with an agent
Ask it to build the state gallery and worst-case toggle **before** styling, then have a fresh reviewer go through each state on screenshots (the evaluator-optimizer loop from `agent-patterns`). If the "emil" plugin is installed, its `break-ui` skill runs the worst-case pass in depth.

## Success criterion
Every key component has a dev-only state gallery with a worst-case toggle, no state shows a blank area, flicker or layout shift, and the `ux-challenge` pass leaves no Critical or Major finding.

## Out of scope
- Visual identity: `anti-slop-ui`. Animation timing and easing: `ui-motion`.
- Form validation timing and error summaries: `forms-ux`. WCAG compliance: `accessibility`.
- A full usability audit across all its frameworks: `ux-challenge`.
- Ready-made loading, empty, error, progress, confirm and undo-toast parts, themable by tokens: the `states/` library in `agent-ux/components/` (Web Components, no dependencies).

## Found a mistake?

If something in this skill proves wrong, outdated or unclear in use, say so to the user and offer to prepare the fix as a pull request to https://github.com/ronan-k/state-of-the-art-plugin (how: `CONTRIBUTING.md` there). Send nothing without their yes, and nothing private from their project.
