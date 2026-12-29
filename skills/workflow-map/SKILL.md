---
name: workflow-map
description: "Use when unsure which skill of this plugin fits the current moment, when asked \"what next?\", \"where am I?\" or \"which skill should I use\", or at the start of non-trivial work: places the work on the build loop (understand, plan, build, prove, review, ship, learn) and names the one skill to run next, with the closest alternative and why not. Recommends only; it does not run the next skill. Not a skill to load for doing the work itself."
---

Version 0.4 · Updated 2026-12-23 · Status: active · Next review: 2027-03-19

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
| A choice hard to undo, or work going in circles | `blind-review` |
| Work the agent cannot grade itself, or a long autonomous build | `agent-harness` |
| Several agents on one product | `parallel-agents` |
| Which changes need which reviewers | `review-policy` |
| A working system whose metric must move | `optimize-metric` |

## Domain skills

Product direction: `product-strategy`. Interfaces: `anti-slop-ui`, `design-md`, `ui-states-feedback`, `forms-ux`, `ui-motion`, `accessibility`, `agent-ux`, `ux-challenge`, `showcase-parity`, `ui-research`. AI features: `agent-patterns`, `agent-runtime-checklist`, `llm-evals`, `voice-agent`. Testing: `test-first`, `e2e-testing`, `persona-testing`. Data and security: `database-migrations`, `web-app-security`. Explaining and teaching: `explain`, `story-explainer`, `interactive-lesson`. Others: `android-offline-first`, `spatial-3d`, `simulation-twin`, `ai-motion-design`, `adapt-open-source`, `plain-writing`, `write-skill`, `office-documents`, `claude-code-fundamentals`.

Skills listed here that are not installed yet are planned; fall back to the nearest installed one and say so.

## Output

Answer first, in one sentence: where the work is on the loop, the skill to run next, and the one-clause reason. Then the closest alternative and why not yet. Add evidence only where it changes the picture (what is committed and what is not, a check the plan asks for that nobody made, a belief of the person that the repository contradicts), in at most five lines. Offer to run the skill; do not run it, and do not start its work while looking (no verdict, no review, no fix).

## When the request is the work itself

A clear task ("rename this", "fix that", "write the test") is not a question about what to do next. Do the task. Do not place it on the loop, do not name this map or a next skill in the report, and do not explain why no plan was written.

## Found a mistake?

If something in this skill proves wrong, outdated or unclear in use, say so to the user and offer to prepare the fix as a pull request to https://github.com/ronan-k/state-of-the-art-plugin (how: `CONTRIBUTING.md` there). Send nothing without their yes, and nothing private from their project.
