---
name: ideate
description: "Use when someone wants ideas before choosing one (improvements to a product or codebase, features, names, directions, ways to solve a problem, surprising angles) rather than refining an idea they already have: ground in the real context, generate widely from several deliberately different frames, then filter hard with explicit criteria and an adversarial pass, and hand over a short ranked list with the reasoning. Not for turning one chosen idea into requirements (brainstorm), building alternatives to compare (prototype) nor judging a single proposal (challenge-audit)."
---

Version 0.1 · Updated 2026-12-19 · Status: to verify · Next review: 2027-01-18

# Ideate: go wide, then cut hard

Asked for ideas, a model returns the ten most probable ones, which are the ten everyone already had. Useful ideation needs grounding (ideas that fit this product, this code, these users), deliberate divergence (frames that force different answers), and honest filtering (most ideas should die, with a reason).

## 1. Ground before generating

- Pin the target: what is being improved, for whom, and what "better" means (a metric, a pain, a goal). If that is unclear, ask one question.
- Read the evidence: the code, the product, user feedback, analytics, the backlog, competitors' public material, past decisions and rejected ideas. Ideas that ignore what already exists or was already tried are noise.
- Note constraints: budget, time, team, platform, what must not change.

## 2. Diverge with different frames

Generate from several frames, each producing its own batch, so they cannot converge:
- **Pain-first**: the worst moments users report; remove each.
- **Inversion**: how would we make this worse? Then reverse each answer.
- **Constraint shifts**: 10× the users, zero budget, one week, offline only, no UI.
- **Analogy**: how does another domain solve the same shape of problem?
- **Subtraction**: what could be removed to make it better?
- **Leverage**: what small change unlocks many others?
- **Wild card**: ideas that would be embarrassing to propose; some are the good ones.

When several agents are available, give each frame to a separate one; independent batches diverge more than one long list.

## 3. Converge with explicit criteria

- Merge duplicates. Score each survivor on criteria agreed or stated up front (impact, effort, confidence in the evidence, fit with strategy, reversibility).
- **Adversarial pass**: for each top candidate, write the strongest reason it will fail or is not worth it. Keep it only if it survives.
- Prefer ideas grounded in evidence you can cite over ideas that merely sound good.

## 4. Hand over

A short ranked list (three to seven), each with: the idea in one sentence, why it fits (evidence), the main risk, the cheapest next step to test it. Then the notable rejects in one line each, so the person sees the space was explored. Offer to take one forward with `brainstorm` or `prototype`.

## Success criterion

The person sees at least one idea they would not have had alone, and can tell from the evidence why each top idea beat the others.

## Out of scope

- Refining a chosen idea into requirements: `brainstorm`. Building alternatives to compare: `prototype`.
- Judging one proposal or adoption question: `challenge-audit`. Product direction over months: `product-strategy` (planned).
