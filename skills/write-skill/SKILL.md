---
name: write-skill
description: "Use when creating, editing, splitting, merging or testing an agent skill (a SKILL.md with optional reference files and scripts), including fixing a skill that does not trigger or is ignored: decide whether a skill is the right container, write a description that triggers on the user's real wording and names its closest neighbour, keep the body to what the base model does not know, split detail into files, and test it against scenarios run with and without the skill. Not for one lesson or fact (capture-learning), why a session misused skills overall (session-retro) nor reviewing any other document (challenge-audit)."
---

Version 0.3 · Updated 2026-12-31 · Status: active · Next review: 2027-01-20

# Write a skill: trigger right, say only what is missing, prove it helps

A skill is context loaded at the right moment. It fails in three ways: it does not load when it should (bad description), it loads and adds nothing the model did not already know (bloat), or it loads and makes things worse (rules that narrow judgment). Writing a skill is closer to writing a test than writing documentation: you prove it changes behaviour.

## 1. Is a skill the right container?

| Need | Container |
|---|---|
| Must always hold, every session | standing instructions (the project's or user's instruction file) |
| Must never happen, detectable | a check, hook, test or lint rule |
| A fact about a system | a dated note in the knowledge store |
| A way of doing a kind of task, loaded when relevant | a skill |

Not a skill either: the story of how one problem was solved once, or a practice the model already follows unprompted. The baseline run in section 5 is what tells you which case you are in.

## 2. One question per skill

A skill answers one precise question ("how do I debug before fixing?"), not a topic ("debugging"). Before creating, check neighbours: if the technique fits an existing skill without changing its question, extend that one. Write the boundary in both skills.

## 3. The description is the trigger

The description is the only part always in context, and the agent decides from it alone.

- Start with "Use when…" followed by the situations, in the words users actually type, including symptoms ("it flickers", "tests are flaky") and error strings, not only the topic name. Third person; it is read as part of the system context.
- Describe the problem, not one technology's symptom of it, unless the skill really is specific to that technology; then say so.
- Name what it delivers as an outcome, then the closest excluded cases and which skill owns them. Keep the step-by-step procedure out: when the description reads like a complete recipe, agents act from it and skip the body, so a two-stage method quietly becomes one stage.
- Agents tend to under-trigger skills: be explicit about the moments it applies, even when the user does not name it.
- Stay well under the usual 1024-character field limit. Every description in the library is paid for on every turn of every session.
- Tune it against queries, not by feel: `references/trigger-tuning.md`.

## 4. The body

- **Only what the base model lacks**: the method, the traps, the decisions, the exact values. Cut general advice it would give anyway. For each paragraph ask whether removing it would change a run.
- **Intent and reasons over absolute rules.** Keep hard rules for costly mistakes, and state why, so the model can judge edge cases. Capital-letter commands are a sign the reason is missing.
- **Match the form to the failure you observed**, because the form that fixes one kind makes another worse:

| Observed without the skill | Form that works | Form that backfires |
|---|---|---|
| Knows the rule, skips it under pressure | a firm rule, its reason, and the exact excuses heard, each answered | soft wording ("prefer", "consider") |
| Does the work but the output has the wrong shape | a positive description of the output: its parts, in order | a list of "do not" items, which the agent negotiates with |
| Leaves out one required element | a named slot in the template it fills | a reminder in prose near the template |
| Right behaviour depends on a condition | "if X is observable, do Y" | a blanket rule with an "unless it matters" clause |

- **Freedom proportional to fragility.** Where many paths work, give direction and heuristics. Where one wrong step is costly (a migration, a destructive batch), give the exact command or script and say not to vary it.
- **One default, one escape hatch.** A menu of five equivalent tools makes the agent choose at random; name the one to use and the case where it does not fit.
- **One term per thing**, used throughout. Synonyms read as different things.
- **Numbered sections, a success criterion, an out-of-scope section** pointing to neighbours.
- **Put the effort into the procedure**: ordered steps saying what to inspect, what to change and how to confirm it. Every check or command the skill asks for has to run where the agent works; try it there, since an impossible check cannot guide or stop anything. Say what to do when a check fails. When cutting, cut examples before steps.
- **Short.** Keep the main file well under about 200 lines; move detail, long examples and reference tables into files the main file names and says when to read. Link every such file directly from the main file: a file reached only through another reference tends to be skimmed, not read. Give a long reference a contents list at the top.
- **Scripts** for deterministic steps the model would otherwise redo by hand each time; keep them small and documented. Say whether to run a script or read it. Have it handle its own error cases with a message that names the fix, and call it through its interpreter (`bash scripts/x.sh`), since packaging can drop the executable bit.
- **Examples**: one complete, real one beats several thin ones. Avoid examples so specific they narrow exploration; vary them if you give several.
- **No dates in the method** ("until March, use the old API"). Put what is current in the body and what is retired in a short "old patterns" note.

## 5. Test it

The full procedure, the case folder layout and the result record are in `references/eval-procedure.md`. The shape:

1. **Baseline before drafting.** Write three to five realistic cases, including one under pressure (time, sunk cost, a user pushing to skip the method) and one near-miss that should **not** trigger the skill. Run them **without** the skill, each in a fresh agent, and write down what goes wrong in the agent's own words. If nothing goes wrong, the skill is not needed. A skill drafted first describes the failures you imagined, not the ones that happen.
2. **Write the least that fixes those failures.** Nothing for hypothetical cases.
3. **Run the same cases with the skill**, again in fresh agents that know nothing of this conversation. Check three things separately: it loaded, it was followed, the failure is gone. When editing an existing skill, the comparison is the previous version, kept as a snapshot.
4. **Grade blind.** A separate agent checks each assertion against the transcript and files without knowing which run had the skill, and must cite evidence. An assertion that passes in both arms measures nothing; replace it.
5. **Read the transcripts, not only the results.** Steps the skill caused that produced nothing are passages to cut. The same helper written from scratch in every run is a script to bundle. A reference file never opened is either dead or badly signposted.
6. **Fix and rerun.** Generalise from a failure rather than patching the one case: a skill tuned to five examples fails on the sixth. If the agent had the skill and still went wrong, ask it what wording would have made the right path unmistakable. The answer tells you whether the problem is content (it was not said), placement (it was not seen) or will (it was seen and argued away).
7. **Wording check, cheap.** Before a full rerun, try a single contested sentence on its own: several fresh one-shot runs with it, several without, in the real surrounding context. If the runs without it do not show the failure, do not add the sentence. If runs with it scatter into different readings, tighten the form before adding words.

For a skill that guards a discipline, see `references/pressure-and-loopholes.md` for building the pressure case and closing the excuses it reveals.

### A skill, or a whole pack, that does not help

A similar overall score can hide tasks rescued and tasks broken, so compare task by task. Then find which of three links is weak before editing, because strengthening one that already works may add text and cost without improving results:

| Question, answered from the transcripts | If no, fix |
|---|---|
| Was the relevant skill loaded? | the description, and links from the skill that runs first |
| Did the agent do the steps? | the step's form (table above), and whether it is feasible here |
| Did its checks cover every requirement of the task? | have the skill list the requirements first and check each at the end |

Following the steps is not the same as succeeding: a run can obey a method perfectly and verify only half of the request.

## 6. Maintain

A tracking header (version, date, status, next review), a changelog line per change, and a review when the underlying tools or models change: instructions a weaker model needed can hold a stronger one back, so rerun the cases and try removing passages. An edit is a change in behaviour like any other; rerun the cases before trusting it. Deprecate rather than leave a stale skill loading.

## Success criterion

The skill loads on the scenarios it should and not on the near-misses, the with-skill runs fix a failure the without-skill runs showed, a blind grader confirmed it with evidence, and the result is recorded next to the skill with its date.

## Out of scope

- A single lesson or fact: `capture-learning`. Skills misfiring across sessions: `session-retro`.
- Reviewing documents in general: `challenge-audit`. Working with the agent day to day: `claude-code-fundamentals`.
- Graders, judges, noise bands and measuring a whole library of skills: `llm-evals`. Running many test agents at once without collisions: `parallel-agents`.
- The prose itself (plain sentences, no filler): `plain-writing`.

## Found a mistake?

If something in this skill proves wrong, outdated or unclear in use, say so to the user and offer to prepare the fix as a pull request to https://github.com/ronan-k/state-of-the-art-plugin (how: `CONTRIBUTING.md` there). Send nothing without their yes, and nothing private from their project.
