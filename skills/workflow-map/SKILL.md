---
name: workflow-map
description: "Use when unsure which skill of this plugin fits the current moment, when asked \"what next?\", \"where am I?\" or \"which skill should I use\", or at the start of non-trivial work: places the work on the build loop (understand, plan, build, prove, review, ship, learn) and names the one skill to run next, with the closest alternative and why not. Recommends only; it does not run the next skill. Not a skill to load for doing the work itself."
---

Version 0.1 · Updated 2026-12-19 · Status: active · Next review: 2027-03-19

# Workflow map: which skill now?

Look at what exists (request, design, plan, branch, diff, PR, failure) and pick the first row that matches.

## The loop

| You have | Next skill | Not this, because |
|---|---|---|
| A fuzzy idea or a request missing the why | `brainstorm` | `plan` would invent product behaviour |
| A wish for many options before choosing | `ideate` | `brainstorm` converges on one |
| A question only a cheap build can answer | `prototype` | a plan would guess |
| An agreed design or clear multi-step request | `plan` | building without one hides decisions |
| A plan or clear build request | `execute-plan` | |
| Something failing or behaving wrong | `debug` | patching before the cause is known |
| A behaviour to implement | `test-first` | |
| About to say "done" | `verify-before-done` | |
| A diff or PR to judge | `review-diff` | |
| Comments on your PR | `address-review-feedback` | |
| Verified work to save and share | `commit-and-pr` | |
| A lesson worth keeping | `capture-learning` | |
| A session that went badly | `session-retro` | |
| Work to continue elsewhere | `handoff` | |
| "Do it all, hands-off" | `lfg` | |

## Judgment and quality

| You have | Next skill |
|---|---|
| A document, plan, decision or skill to stress-test | `challenge-audit` |
| Work the agent cannot grade itself, or a long autonomous build | `agent-harness` |
| Several agents on one product | `parallel-agents` |
| Which changes need which reviewers | `review-policy` |
| A working system whose metric must move | `optimize-metric` |

## Domain skills

Interfaces: `anti-slop-ui`, `design-md`, `ui-states-feedback`, `forms-ux`, `ui-motion`, `accessibility`, `agent-ux`, `ux-challenge`, `showcase-parity`. AI features: `agent-patterns`, `agent-runtime-checklist`, `llm-evals`, `voice-agent`. Testing: `test-first`, `e2e-testing`, `persona-testing`. Data and security: `database-migrations`, `web-app-security`. Explaining and teaching: `explain`, `story-explainer`, `interactive-lesson`. Others: `android-offline-first`, `spatial-3d`, `simulation-twin`, `ai-motion-design`, `adapt-open-source`, `plain-writing`, `write-skill`, `claude-code-fundamentals`.

Skills listed here that are not installed yet are planned; fall back to the nearest installed one and say so.

## Output

One line: where the work is on the loop, the skill to run next, and the one-clause reason. Offer to run it; do not run it.
