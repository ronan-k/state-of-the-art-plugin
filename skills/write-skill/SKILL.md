---
name: write-skill
description: "Use when creating, editing, splitting, merging or testing an agent skill (a SKILL.md with optional reference files and scripts), including fixing a skill that does not trigger or is ignored: decide whether a skill is the right container, write a description that triggers on the user's real wording and names its closest neighbour, keep the body to what the base model does not know, split detail into files, and test it against scenarios run with and without the skill. Not for one lesson or fact (capture-learning), why a session misused skills overall (session-retro) nor reviewing any other document (challenge-audit)."
---

Version 0.1 · Updated 2026-12-19 · Status: to verify · Next review: 2027-01-18

# Write a skill: trigger right, say only what is missing, prove it helps

A skill is context loaded at the right moment. It fails in three ways: it does not load when it should (bad description), it loads and adds nothing the model did not already know (bloat), or it loads and makes things worse (rules that narrow judgment). Writing a skill is closer to writing a test than writing documentation: you prove it changes behaviour.

## 1. Is a skill the right container?

| Need | Container |
|---|---|
| Must always hold, every session | standing instructions (the project's or user's instruction file) |
| Must never happen, detectable | a check, hook, test or lint rule |
| A fact about a system | a dated note in the knowledge store |
| A way of doing a kind of task, loaded when relevant | a skill |

## 2. One question per skill

A skill answers one precise question ("how do I debug before fixing?"), not a topic ("debugging"). Before creating, check neighbours: if the technique fits an existing skill without changing its question, extend that one. Write the boundary in both skills.

## 3. The description is the trigger

- Start with "Use when…" followed by the situations, in the words users actually type, including symptoms ("it flickers", "tests are flaky") and not only the topic name.
- Name what it delivers in a clause, then the closest excluded cases and which skill owns them.
- Agents tend to under-trigger skills: be explicit about the moments it applies, even when the user does not name it.

## 4. The body

- **Only what the base model lacks**: the method, the traps, the decisions, the exact values. Cut general advice it would give anyway.
- **Intent and reasons over absolute rules.** Keep hard rules for costly mistakes, and state why, so the model can judge edge cases.
- **Numbered sections, a success criterion, an out-of-scope section** pointing to neighbours.
- **Short.** Keep the main file well under about 200 lines; move detail, long examples and reference tables into files the main file names and says when to read.
- **Scripts** for deterministic steps the model would otherwise redo by hand each time; keep them small and documented.
- Avoid examples so specific they narrow exploration; vary them if you give several.

## 5. Test it

1. Write three to five realistic scenarios, including ones with pressure (time, a user pushing to skip the method) and a near-miss that should **not** trigger it.
2. Run them **without** the skill and record what goes wrong. If nothing goes wrong, the skill is not needed.
3. Run them **with** the skill. Check it triggered, it was followed, and the failure is gone.
4. Fix wording where the agent found a loophole or misread a rule; rerun.
5. For the description, test the trigger on a set of phrasings that should and should not load it.

## 6. Maintain

A tracking header (version, date, status, next review), a changelog line per change, and a review when the underlying tools or models change. Deprecate rather than leave a stale skill loading.

## Success criterion

The skill loads on the scenarios it should and not on the near-misses, and the with-skill runs fix a failure the without-skill runs showed.

## Out of scope

- A single lesson or fact: `capture-learning`. Skills misfiring across sessions: `session-retro`.
- Reviewing documents in general: `challenge-audit`. Working with the agent day to day: `claude-code-fundamentals`.
