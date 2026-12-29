---
name: review-policy
description: Use when coding agents produce more pull requests than people can review and you must decide which changes need a human, how many, and who: sorting changes by risk with a classifier prompt, two reviewers for the costly classes (payments and billing, user data, security, sign-in, credentials, compliance), one or none for the rest, a policy file with per-folder overrides, a rule for when an approval must be redone, and validating the whole policy on a year of past incidents and reverts before relaxing anything. Use it when reviews became a stamp, a backlog or a bottleneck, or when nobody on the team can explain code the agents wrote any more (comprehension debt): two human gates (plan and ship), architecture rules as failing checks, a risk-scaled verification loop, and an understanding check for the riskiest files. Not for reviewing the diff itself (the external code-review skills), a security checklist for the app (web-app-security), challenging a document (challenge-audit) nor judging an agent's own work in a build (agent-harness).
---

Version 0.2 · Updated 2026-12-11 · Status: active · Next review: 2027-03-10

# Review policy: spend human attention where a mistake is expensive

When agents multiply the number of changes, review breaks in one of two ways: people rubber-stamp each other's changes, or a backlog grows. Both are the same failure: every change gets the same attention. The fix is a written policy that gives each change the attention its risk deserves, and a way to prove the policy works before you rely on it.

## 1. Sort by risk with one question per change
A classifier (a prompt run by a model, or a person on a small team) gets three things: a short description of the product and where its risks lie, the cost of getting each kind of change wrong, and the change itself plus the signals already there (automated review, tests, security scan). It returns **higher risk** or **lower risk**, with a reason in one line.
- Start with two classes, not a scale. A multi-criteria decision tree flagged too many safe changes in the case this is drawn from; a model reading the product's context did better.
- **Always higher risk**, whatever the model says: payments and billing, user data, security, sign-in and sessions, credentials and secrets, anything a regulation requires a person to approve.
- Treat a classifier "unsure" as higher risk.

## 2. Map risk to people
| Class | Required |
|---|---|
| Higher risk | Two humans, at least one who did not prompt the change |
| Lower risk, all automated signals green | One human, usually the person who directed the agent; they read the diff and merge |
| Lower risk in an area you have measured as safe (docs, tests, generated code) | None, with a monitor (section 4) |

A person who merges a change they cannot explain is not a review: the one human must be able to say what it does and what could break.

## 3. Write the policy down, with overrides
- One default policy file at the root of the repository, plus a nested file per folder or product that tightens or relaxes it. One classifier for a mobile app, an API and a billing service is too strict for one and too loose for another.
- Changes to the policy itself go through two humans.
- A **break-glass** rule for incidents: which requirements may be waived, by whom, and a note written afterwards.
- **Redo approval** when a pushed change alters the intent or the shape of what was approved, not for every small fix.
- Where risk is high everywhere (a startup path every feature touches), reduce the blast radius by splitting the code, rather than accepting heavy review as the permanent answer.

## 4. Prove it before relaxing it
1. Build ground truth from **outcomes**, not from review comments (which are inconsistent): incidents, reverts, fixes shipped forward, blocked releases.
2. Replay the classifier and the automated review on the past year of changes, with a held-out test set. Report the share of real incidents it would have flagged, and the share of safe changes it would have flagged. Do not relax anything while only one of these two numbers is known.
3. Roll out by relaxing one path at a time and **monitor a metric on it**, for example reverts per 1,000 merged changes. Alert when it degrades and tighten again.
4. Run a daily check of outcomes against baseline. A missed baseline is investigated before the next relaxation.
5. Expect trust to lag the tooling: people keep asking for reviews on changes the policy says need none. Show them the outcome data instead of forbidding it.

Automated review that feeds the classifier should skip drafts, comment on patterns rather than every instance, put important issues before nits, and look only at what changed in later rounds, or people stop reading it.

## 5. When nobody can explain the code any more (comprehension debt)
Reading every diff does not scale, and reading diffs does not rebuild understanding either. Move human attention to the places where it still pays, and make the rest checkable by machines.
1. **Two gates only.** A *plan gate* before generation (a short spec and the data-flow outline: who owns what, which layer may call which) and a *ship gate* before merge. Everything between is the agent loop. A wrong plan caught at the gate saves reading hundreds of generated lines.
2. **Architecture as failing checks.** Write each architectural rule you care about (no dependency cycles, UI never imports the data layer, no direct calls between services) as a fitness function in CI, with a dependency-rule tool for your language. A merge that breaks one is blocked, whoever or whatever wrote it.
3. **Verification that scales with risk.** Run the eval or test suite on every PR and nightly; run more scenarios for higher-risk classes (for example 20 conversations nightly, 100 or more for risky changes). Add consumer-driven contract tests for the most-used API: tests written by the same agent that wrote the code share its blind spots, callers' expectations do not.
4. **Rules are the review surface.** Review the instruction files (CLAUDE.md or AGENTS.md, versioned prompts, rule files given to automated reviewers) rather than every output they shaped. A repeated review comment becomes a rule in the file.
5. **Understanding check for the riskiest files.** For auth, crypto, data access and infrastructure, a person still reads the lines. Where code is agent-written and critical, record who can explain it: have that person answer a few questions about behaviour (what happens if X fails, which caller depends on Y) checked against a real run of the code, not graded by a model. Mark the answer stale when the file changes.
6. Start with **one** gate this sprint (a fitness function, a contract test on the busiest API, or mandatory plan review), owned by a senior person, then add the next.

## Success criterion
- The policy file exists, names the always-higher-risk classes and the required reviewers, and says when approval is redone.
- The classifier was replayed on past outcomes and both numbers (incidents caught, safe changes flagged) are written down.
- Each relaxed path has a named metric with an alert threshold.
- At least one architectural rule fails CI when broken, and each critical agent-written file has a named person who passed an understanding check since it last changed.

## Limits
- Section 5 is reported practice (vendor guides, one early open-source tool for understanding checks whose own backtests were mostly null): treat it as a starting point and measure.
- A classifier is a model: it is wrong sometimes, so it narrows human review, it does not replace it where a regulation or a contract requires a person.
- The published evidence for this approach is one organisation's own, self-assessed, without a published false-positive rate for the classifier: treat the numbers you gather yourself as the only proof.
- Small teams do not need a model: a two-line written rule (which folders need two people) is the same policy.

## Out of scope
- Reading and judging a diff: the external `ce-code-review` and `code-review` skills. Committing and opening PRs: `ce-commit-push-pr`.
- The security content of a review: `web-app-security`. Judging an agent's work inside a build: `agent-harness`.
- Several agents on one repo and merge order: `parallel-agents`. Challenging a document or plan: `challenge-audit`.

## Found a mistake?

If something in this skill proves wrong, outdated or unclear in use, say so to the user and offer to prepare the fix as a pull request to https://github.com/ronan-k/state-of-the-art-plugin (how: `CONTRIBUTING.md` there). Send nothing without their yes, and nothing private from their project.
