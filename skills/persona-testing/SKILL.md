---
name: persona-testing
description: Use when you need to find what real users will hit that your own tests never imagined: agents that play realistic personas (low vision at 200% font, right-to-left language, flaky network, one hand on a train, impatient first-timer, small old phone, tablet) and use the running app or site like a newcomer, screenshot after every action, and report blockers with steps to reproduce; plus measuring what an agent can't feel (latency, jank, animation timing) with instruments instead of guessing. Use it before a release or when users report problems tests missed. Turns each confirmed bug into a scripted test. Not for fixing animations once measured (ui-motion), scripted end-to-end tests (e2e-testing), the WCAG checklist (accessibility) nor a heuristic usability audit (ux-challenge).
---

Version 0.3 · Updated 2026-12-10 · Status: active · Next review: 2027-03-10

# Testing like real users

Your tests check what you planned. Personas find what nobody thought to test: in one public run, 20 persona agents found 46 bugs in a popular app, 34 of them unrelated to font size or accessibility (broken flows, silent failures, missing translations, tablet layouts), and one blocker: on a small phone in Swedish at the largest text size, a message could not be sent at all.

## 1. Pick personas that carry constraints
Each persona = a profile, a **goal**, and a device setup. Pick 4 to 8 that match your users, covering these constraints:

| Persona (example) | Device setup | Goal |
|---|---|---|
| Retiree, low patience with jargon | Small old phone, font 130% | Create an account and set up the first item without help |
| Student who skips all text, taps fast | Recent phone, dark mode | Reach the main feature as fast as possible |
| Reader of a right-to-left language | Locale `ar`, font 115% | Do the main task; check text, icons and arrows are mirrored |
| Commuter, one hand, flaky connection | Network flaky, leaves and comes back | Finish the task in short sessions |
| Low-vision user | Font 200%, high contrast | Read every screen and finish one task without zooming |
| Tablet user | Tablet, other language | Judge whether the layout uses the space |
| Field worker (adapt to your app) | Gloves, sunlight, poor signal | The job's core action, offline then online |

Give each persona a **test email pattern** and test data; never real addresses.

## 2. The tester's rules
Give these to each persona agent, which runs in its own context and ideally without the source code:
1. **Screenshot after every action** and look at it before the next one. Number them.
2. **A blocked step is a finding, not the end.** Write it down, then try what a real user would, changing one thing at a time (scroll, go back, another button, shorter input) until through.
3. Before reporting that a setting does nothing, leave the screen, come back and look again.
4. **Budget about 30 actions**, then write the report. Stop early only after two crashes or four failed attempts at the same step.
5. Never clear app data or reinstall mid-run.
6. Check, on this device: onboarding to the main screen; the persona's goal; cut text, buttons hidden by the keyboard, notch or home bar; empty and error states (no network, empty lists, wrong input); unnamed controls and touch targets under the minimum in `accessibility`.

## 3. Measure what the agent can't feel
An agent doesn't sense time, so give it instruments and thresholds:
- **Slow network**: emulate it (Playwright `page.route` with a delay, Chrome DevTools network throttling, the Android emulator's network speed setting) and repeat the goal.
- **Slow device**: throttle CPU 4x (Chrome DevTools) and redo the main flow.
- **Responsiveness**: measure Interaction to Next Paint on the key interactions (good: 200 ms or less) and layout shift on load (good: 0.1 or less), with the browser's performance tools or the `web-vitals` library. Those thresholds are defined on real users' data (75th percentile); a throttled lab run is a stand-in, so leave a margin.
- **Animation**: record a video of the interaction (Playwright `recordVideo`) or slow the animation down in code, then check frames: start state, end state, nothing jumps, nothing animates from `scale(0)`. Timing rules live in `ui-motion`.
- **Give the agent the instruments directly**: the Chrome DevTools MCP server lets a coding agent open real Chrome, throttle CPU and network, record a **performance trace** (this is where the responsiveness numbers come from), inspect network requests and read console errors, then fix and re-test until the thresholds pass. Its Lighthouse tool covers accessibility, SEO and best practices, not performance. On Android, the Android CLI and the Maestro MCP server give an agent screenshots and taps on an emulator.
- **A performance claim needs a protocol** (reported practice, one source): measure on a **production build** run locally, not the dev server; take the **median of about five runs**; change **one thing per commit** and revert any change that does not improve the number; diff a screenshot after each fix to catch visual regressions; and write down the **command that produced each figure**. Never report "300% faster" without the command, the build and the before and after medians.
- **Sound or voice**: the agent can't hear; flag anything audio for a human check rather than guessing.

## 4. The report
Each persona writes `results/<persona>/report.md`:
- 5-line summary with the device setup.
- Issues, most severe first: screenshot numbers, steps to reproduce, actual result, expected result, severity (blocker, major, minor, cosmetic).
- Device-specific layout problems, same format.
- The persona's verdict in their own words: would they keep the app, score out of 10.

And `results/<persona>/findings.json` (`score`, `issues` with title, severity, screen, screenshots) so runs can be compared between versions.

## 5. Every bug becomes a test
A persona that found a bug took a path no script had. Turn each confirmed path into a deterministic test (Playwright for web, Maestro or Compose tests for Android) that runs **without a model** in CI. The persona run finds; the scripted test guards.

## 6. When and how much
- Run the full persona set before each release, and 2-3 personas on pull requests that touch a main flow.
- Cost in public runs: reported at well under a dollar of model usage per device (the project's own figure, not checked here); GitHub's runners are free on public repos.
- A ready-made setup for mobile apps and mobile web exists: the open-source `mobile-agent-testers` project (MIT; a repository template with iOS Simulator and Android emulator runs on GitHub Actions and 20 personas). For web, Playwright device emulation with the rules above does the job.

## Success criterion
Before a release, at least 4 personas with different constraints reached their goal or produced a reproducible blocker report; network and CPU throttling were applied to the main flow; key interactions are measured under the thresholds; and every confirmed bug has a scripted regression test.

## Out of scope
- Writing and running scripted end-to-end tests: see `e2e-testing`.
- The full accessibility checklist: see `accessibility`.
- A heuristic usability audit of a design: use `ux-challenge`.
- Judging the build against its contract during development: see `agent-harness`.
- Testing a native mobile app as a user: the external `mobile-agent-testers` (section 6).

