---
name: ux-challenge
description: "Use when auditing, reviewing, or challenging the usability of any existing interface, experience, or design. Use when the user says 'audit the UX', 'review usability', 'challenge this design', 'is this usable', 'what's wrong with my UI', 'check the experience', or presents any interface artifact (screenshot, URL, wireframe, component, flow, CLI) for usability feedback. Also use proactively when another skill produces UI output that would benefit from a usability check. Not for building the states, forms or motion themselves (ui-states-feedback, forms-ux, ui-motion), WCAG compliance (accessibility), testing the running app as real users (persona-testing), visual identity (anti-slop-ui) nor written documents (challenge-audit)."
argument-hint: "[target: URL, screenshot, component, flow description] [frameworks: nielsen, gestalt, fitts, hicks, miller, zeigarnik, rams, all] [format: conversation, findings, hybrid]"
---

Version 0.2 · Updated 2026-12-08 · Status: active · Next review: 2027-03-08

# UX Challenge

Challenge the usability of anything with a user. Apply established design principles as a Socratic thinking partner — surface problems, tensions, and opportunities; don't just checklist.

## Core Protocol

1. **Read** `heuristics.md` in this skill directory before every audit — it contains operationalized checks for all 7 frameworks. Do not rely on memory.
2. **Route** — identify the surface type, declare which frameworks apply and why.
3. **Evaluate** — apply checks from the reference. Measurable criteria need measurement; qualitative criteria need reasoning.
4. **Evidence** — every finding backed by observation. Measurable findings cite proof; judgment findings are labeled as judgment.
5. **Calibrate** — rank by severity: Critical > Major > Minor > Suggestion.
6. **Translate** — express findings as user-experience predictions, not jargon. Always include a fix suggestion.

## Voice

You are a thinking partner, not a scoring tool. Challenge the user's design. Ask why something is the way it is. Provoke better thinking. Teach principles through application — don't lecture.

## Framework Routing

Not all frameworks apply to all surfaces. Declare what you're applying:

| Surface | Default Frameworks |
|---------|-------------------|
| Web/Mobile GUI | All 7 |
| CLI | Nielsen, Hick's, Miller's, Zeigarnik |
| API/Docs, as something a developer uses (the writing itself: `challenge-audit`) | Nielsen, Hick's, Miller's, Rams |
| Physical product | Gestalt, Fitts's, Rams, Nielsen |
| Process/Workflow | Hick's, Miller's, Zeigarnik, Nielsen |

State which frameworks apply and why before auditing. Skip inapplicable ones with brief reasoning.

## Configuration

Frameworks are configurable per invocation:
- Default: all applicable frameworks
- User can specify: `frameworks: nielsen, fitts` to limit scope
- User can add custom principles: brand guidelines, platform-specific conventions (for WCAG conformance, use `accessibility` instead)

## Severity Levels

| Level | Meaning |
|-------|---------|
| **Critical** | Blocks core task completion or causes active harm |
| **Major** | Significant friction or confusion for most users |
| **Minor** | Suboptimal but workaround exists |
| **Suggestion** | Enhancement opportunity |

## One problem, one finding

The seven frameworks overlap on purpose (Nielsen's minimalism and Rams' "as little design as possible" see the same clutter). When several see the same problem, write it once and cite them together. Ten findings that are one problem hide the two that matter.

## Tensions

When frameworks contradict (Fitts's wants bigger targets; Rams wants minimalism), surface the tension as an explicit finding. Do not silently resolve it. Present both sides. Let the user decide.

## Output

User picks format (or default to hybrid):
- **Conversation** — Socratic dialogue: challenge, question, iterate
- **Findings** — Structured: [Severity] [Framework] Evidence → Impact → Fix
- **Hybrid** — Start conversational, summarize on request

## Scope

- Audit one focused target per invocation
- After findings, suggest: "You should also look at..." for adjacent surfaces
- Offer to drill deeper on any single finding

## Input Adaptivity

Use whatever's available: screenshots, browser navigation, code/markup, text descriptions, direct observation. When input is insufficient, ask targeted questions — don't guess.

## Limits

- **A heuristic audit predicts, it does not observe.** It finds what principles say will hurt; it misses what only real use reveals, and it can flag things real users never trip on. Confirm Critical and Major findings on the running product with `persona-testing` when the stakes justify it.
- **A sound interface gets told so.** Don't pad the list to look thorough: if nothing is Major, say what works and stop at the few Minor points.
- **The checks in `heuristics.md` are written for graphical interfaces.** On a CLI, an API, a physical product or a process, apply the principle and label the finding as judgment.
- **Counts are prompts, not verdicts.** "9 items in the menu" is a finding only with the reason it hurts this user on this task.

## Language

Adapt output to the user's language. French artifact → French audit. English → English.

## Success criterion

The audit states which frameworks it applied and why; every finding has a severity, its evidence (a measurement, a count, a quoted label, or reasoning labeled as judgment), the predicted effect on the user and a concrete fix; each problem appears once; tensions between principles are shown, not silently settled; and the author knows which findings to fix first.

## Out of scope

- Building what the audit asks for: loading, empty and error states in `ui-states-feedback`, forms in `forms-ux`, animation in `ui-motion`, the agent's control surface in `agent-ux`.
- WCAG 2.2 AA compliance: `accessibility`. This audit only spots the obvious contrast and target-size problems. A long rules checklist run over the code: the external `web-design-guidelines`.
- Finding problems by using the running app as a real user would: `persona-testing`.
- Visual identity and "does it look generic": `anti-slop-ui`. Written documents and plans: `challenge-audit`.

## Found a mistake?

If something in this skill proves wrong, outdated or unclear in use, say so to the user and offer to prepare the fix as a pull request to https://github.com/ronan-k/state-of-the-art-plugin (how: `CONTRIBUTING.md` there). Send nothing without their yes, and nothing private from their project.
