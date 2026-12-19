---
name: explain
description: "Use when someone asks why or how something is the way it is (why this code has this shape, how a flow works end to end, what happened over a week of commits, what a confusing message, file, log or passage means), or says they did not follow the last answer: build the explanation from evidence (code, history, docs, runs), pitch it at the reader's level, lead with the answer, and mark what is inferred versus shown. Not for an interactive animated walkthrough of a system for an audience (story-explainer), a lesson app (interactive-lesson), rewriting prose plainly (plain-writing) nor judging whether a design is good (challenge-audit)."
---

Version 0.1 · Updated 2026-12-19 · Status: to verify · Next review: 2027-01-18

# Explain: answer the question, show the evidence, at their level

A good explanation answers the question actually asked, in words the reader already has, and lets them check it. A bad one restates the code in prose, guesses at history, or buries the answer under context.

## 1. Pin the question and the reader

- What exactly do they want: what it does, how it works, why it is this way, what happened, or what something means?
- Who is reading: the author, a newcomer, a non-developer, a manager? Match their vocabulary; define any term they may not have, once.
- "I didn't follow" means simpler and shorter, not the same thing again louder.

## 2. Gather evidence

- **How it works**: trace the real path through the code, entry point to effect, and run it if that is cheap.
- **Why it is this way**: commit messages, PR discussions, linked tickets, design docs, comments, `git blame` and `git log -S` on the key lines. Constraints often explain shapes that look odd.
- **What happened**: commits, merged PRs, deployments and incidents over the window, grouped by theme rather than by date.
- Separate **shown** (you saw it) from **inferred** (likely, from patterns). Never present an inferred motive as recorded history.

## 3. Shape the answer

- **Answer first**, in one to three sentences. Then the supporting detail, ordered from what matters most.
- **Concrete before abstract**: one example walk-through beats a general description.
- **A small diagram or table** when the structure is easier to see than read (a sequence, a dependency, before and after).
- **Point to the source**: file and line, commit, document, so they can verify and go deeper.
- **Say what you do not know** and how it could be found out.
- Stop when the question is answered; offer depth rather than dumping it.

## Success criterion

The reader can restate the answer in their own words on the first read, and can verify each claim from the pointers given.

## Out of scope

- An animated, chaptered walkthrough for an audience: `story-explainer`. A lesson where the learner manipulates a model: `interactive-lesson`.
- Making prose plainer: `plain-writing`. Judging whether a design is good: `challenge-audit`.
