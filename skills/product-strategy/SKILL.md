---
name: product-strategy
description: "Use when starting a product, writing or updating its strategy document, changing direction, or deciding what to build next and in what order over the coming months: the problem and who has it, the bet and why now, what the product will not do, the few metrics that prove it works, the roadmap as ordered bets with kill criteria, kept in a short living file the team and agents read before planning. Not for scoping one feature (brainstorm), generating options (ideate), judging a proposal (challenge-audit) nor delivering a client app on an open-source base (adapt-open-source)."
---

Version 0.1 · Updated 2026-12-19 · Status: to verify · Next review: 2027-01-18

# Product strategy: one page that says what we bet on and what we refuse

Coding agents make building cheap, so the scarce decision is what to build. Without a written strategy every feature request looks equally good, the product sprawls, and agents plan features that contradict each other. A short strategy file fixes the frame that every brainstorm and plan inherits.

## 1. Gather before writing

Interview the owner one question at a time (as in `brainstorm`) and read what exists: users' words (support tickets, interviews, reviews), usage data, competitors' public material, past decisions. Ask for a real story of the problem happening.

## 2. The document

Keep it to one or two pages, in a file at the repository root (for example `STRATEGY.md`) so agents read it before planning.

1. **Problem**: who has it, the moment it hurts, what they do today instead, and what that costs them.
2. **Target user**: the first narrow segment you will win, not everyone who might benefit.
3. **The bet**: what you believe that others do not, and why now (a new capability, cost, regulation, behaviour).
4. **What we will not do**: explicit non-goals and segments you refuse. This section prevents most sprawl.
5. **Principles**: three to five tie-breakers for product decisions ("offline beats features", "one screen per job").
6. **Metrics**: one north-star metric tied to user value, plus two or three guardrails. Each measurable now or with a named instrument.
7. **Roadmap as bets**: ordered, each with the hypothesis, the smallest version that tests it, the signal that means continue, and the kill criterion. Near bets concrete, far bets coarse.
8. **Open questions** and the cheapest way to answer each.
9. **Date and owner**; a changelog line per revision.

## 3. Test it

Read it against recent and upcoming feature requests: does it clearly say yes or no to each? If it cannot decide, it is too vague. Have it challenged (`challenge-audit`, adoption and skeptic lenses).

## 4. Keep it alive

Revisit at each bet's signal date or when evidence contradicts it. Changing direction is fine; doing it silently is not. Update the document first, then the plans.

## Success criterion

The team and its agents can say yes or no to a new feature request by pointing at a line of the document, and each roadmap bet has a signal that would make you stop.

## Out of scope

- Scoping one feature: `brainstorm`. Options to choose from: `ideate`. Challenging the document: `challenge-audit`.
- Client apps on an open-source platform, licence and offer: `adapt-open-source`.
