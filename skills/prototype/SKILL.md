---
name: prototype
description: "Use when a question about how something should work, feel, look or read cannot be settled by discussion and committing to the wrong answer would be expensive: build a deliberately throwaway prototype to answer exactly that question, or build several competing solutions to one brief and compare them on agreed criteria before keeping the best ideas. Not for production code (execute-plan), discovering what to build in conversation (brainstorm), generating ideas without building (ideate) nor making a demo look as good as the product (showcase-parity)."
---

Version 0.1 · Updated 2026-12-19 · Status: to verify · Next review: 2027-01-18

# Prototype: build to learn, then throw it away

With a coding agent, a working sketch can cost less than the meeting about it. A prototype is the right tool when seeing or using something will settle a question that words cannot. The danger is the opposite: a prototype that quietly becomes the product, with none of the care production code needs.

## 1. Name the question

Write the one question the prototype answers ("Does drag-to-reorder feel better than arrows on mobile?", "Can this API return results under 200 ms?", "Which of these three layouts do users understand?"). Everything not needed to answer it is out: no auth, no error handling, no tests beyond what the answer needs, fake data, hard-coded paths.

## 2. Choose the shape

| Question type | Prototype |
|---|---|
| Feel, flow, interaction | clickable UI with fake data |
| Feasibility, performance | the narrowest technical spike through the risky part |
| Wording, information | a page or document mock |
| Choosing between approaches | a bake-off (section 3) |

## 3. Bake-off: several solutions to one brief

When the best approach is genuinely unclear:
1. Write one brief and the comparison criteria before building (what wins: speed, clarity, code size, user preference, cost).
2. Build each alternative independently, ideally by separate agents that do not see each other's work, so they diverge for real.
3. Compare against the criteria with evidence (measurements, screenshots, a user's reaction), not impressions.
4. Synthesise: often the winner borrows the best idea from a loser. Record why the others lost.

## 4. Keep it throwaway

- Label it as a prototype in its folder name, branch and first line of its README.
- Keep it out of the production path.
- Bring back the **answer**, not the code: what was learned, the evidence, and what that means for the design. Keeping any of its code is a new request that goes through `brainstorm` or `plan` and gets tests.

## Success criterion

The question is answered with evidence the person accepts, in a fraction of the cost of building it properly, and no prototype code reached production by accident.

## Out of scope

- Production implementation: `plan`, `execute-plan`. Requirements in conversation: `brainstorm`. Ideas without building: `ideate`.
- Making a film or demo match the live product: `showcase-parity`.
