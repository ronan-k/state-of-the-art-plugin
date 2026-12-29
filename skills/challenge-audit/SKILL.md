---
name: challenge-audit
description: "Use when reviewing, auditing, or challenging any written artifact, plan, decision, or reasoning: a spec, proposal, strategy, RFC, email, PR description, or a skill or agent instruction file. Use when the user says 'audit this', 'challenge this', 'review my doc', 'poke holes', 'stress-test this', 'what am I missing', or presents work for critical feedback, or asks for a verdict on adopting a named library, vendor, method or outside recommendation ('should we adopt X', 'X or Y for this project'). Also use when another skill needs a quality/logic check on its output. Not for the usability of an interface (ux-challenge), a code diff (review-diff), judging a built app against its done-contract (agent-harness) nor how to write an instruction file or a skill in the first place (claude-code-fundamentals, write-skill)."
argument-hint: "[intensity: quick-check | full-audit | red-team] [format: questions | findings | narrative | all]"
---

Version 0.6 · Updated 2026-12-21 · Status: active · Next review: 2027-03-21

# Challenge Audit

Challenge any artifact using structured consulting frameworks as thinking lenses. The goal is not scoring — it's making the user's work stronger by surfacing structural weaknesses, missing arguments, logical gaps, and unstated assumptions.

## Core Protocol

1. **Read** `frameworks.md` in this skill directory before every audit — it contains the full intellectual content of the 4-layer framework system. Do not rely on memory.
2. **Identify** what is being audited (document, plan, decision, reasoning, strategy, skill) and who will read it.
3. **Apply** the layered frameworks top-down: Structure → Narrative → Argumentation → Delivery. A broken structure makes the lower layers premature, so stop there and say so.
4. **Challenge** on three dimensions:
   - **What's there** — is it well-structured, logical, complete, clear?
   - **What's missing** — gaps, blind spots, unstated assumptions, missing counterarguments?
   - **What could break** — adversarial scenarios, edge cases, what an opponent would attack?
5. **Deliver** findings, then offer to drill deeper.

## Intensity Levels

| Level | Trigger | Behavior | Frameworks |
|---|---|---|---|
| **Quick-check** | Default, or user says "quick" | Top 1-3 issues. Fast, focused. Skip lower layers if structure is sound. | Invisible: findings only, no jargon |
| **Full-audit** | User says "full audit", "deep review" | All 4 framework layers applied. Complete findings. | Named, with why each applies |
| **Red-team** | User says "red-team", "break this", "steel-man against" | Adversarial posture. Construct the strongest counterargument. Find the kill shot. | Named |

If the user doesn't specify, default to **quick-check**. Escalate if issues warrant deeper analysis.

## Output Formats

The user can request any combination:

- **Challenge questions** — "Your reader/stakeholder will ask..." / "What happens if...?"
- **Structured findings** — [Layer] → Evidence → Gap/Weakness → Recommendation
- **Narrative notes** — Flowing, direct partner-review-style commentary

Default: **structured findings + challenge questions**. If the user asks for "all", deliver all three formats.

After the findings, offer dialogue: "Want me to drill deeper on any point?" Then probe, challenge the user's answers, and iterate until the work is stronger. Don't rewrite the artifact unless asked: the author keeps the pen.

## Invocation Modes

- **Interactive** — User triggers directly. Full delivery.
- **Suggested** — When the agent detects a finalized artifact (spec, proposal, plan), suggest: "Want me to challenge-audit this before you ship it?"
- **After a new model** (the vendor documentation describes a built-in prompt audit, `/doctor prompt-audit`, that flags instructions written for older models, dead references and conflicts): re-audit your skills and instruction files with the audit prompt each time a stronger model ships, and look specifically for lines the model no longer needs (steps it now does by default, rules that only compensated for an old weakness). Cut them and re-run your evals: shorter files mean less to read and fewer places for instructions to conflict. Keep any rule whose removal makes an eval fail.
- **Review persona** — Other skills can invoke this as a quality check. Return compact findings only.

## Red Flags (things that always deserve a finding)

- Conclusion/recommendation not upfront (buried lede)
- Claims without evidence or reasoning
- Categories that overlap or leave gaps
- No explicit "ask" or next step
- Missing counterargument or rebuttal
- Narrative that loses the reader's thread
- Audience mismatch (wrong level of detail for the reader)

## Limits (the rebuttal to this skill)

- **Sound work gets told so.** If the top issue is minor, say the artifact holds and name what makes it hold. An audit that always returns three problems teaches the author to ignore it.
- **It audits reasoning, not truth.** It can show that a claim has no evidence or contradicts another line; it cannot confirm a number it has no source for. Flag such claims as unverified.
- **Every finding quotes or points to the passage** it is about. A finding with no evidence in the artifact is itself a claim without grounds.
- **The lenses come from business writing.** Fiction, legal drafting and code need other reviewers.

## Applies to itself

This skill and the skills beside it are written artifacts, so they are audited the same way: one governing question, a boundary that is MECE with the neighbours, a reason behind each rule, stated limits, a checkable outcome. `frameworks.md` has a calibration row for skills and agent instructions. In this library, every new or changed SKILL.md gets a quick-check before release (README, rule 6.4).

## Language

Adapt output to the user's language. If the artifact is in French, audit in French. If in English, audit in English.

## Planning documents: role lenses and readiness

For requirements, plans and specs headed into implementation, read `references/planning-documents.md` and add role lenses on top of the four layers. The question changes from "does it communicate?" to "would following it produce the agreed work?".

- **Lenses, chosen by what the document shows.** Always the **consistency reader** (does it disagree with itself?) and the **builder and operator** (can it be built, deployed and rolled back as described with what the project really has?). On every plan, the **scope keeper** (is each mechanism earning its place, and is anything risky left out?). On signals only: the **security reviewer**, the **product owner**, the **designer** and the **skeptic**. Read each lens independently, ideally with separate reviewers, so one view does not crowd out another.
- **Calibrate to the document.** Requirements are not faulted for missing implementation detail, and a plan built on approved requirements does not get its premise reopened. A decision already settled is challenged only on whether it can work, not on preference.
- **Admit findings by consequence.** A finding stays only if following the document leads to a wrong outcome, a blocked implementer or avoidable rework. "More thorough" is not a consequence, and removing an unearned mechanism is as valid a finding as adding a missing one.
- **Keep three things apart**: slips the document itself settles, proposed fixes, and decisions only the author can make. Severity does not decide who chooses.

Finish with a readiness verdict: ready, ready after the listed P0/P1 fixes, or not ready. The P0/P1 findings are folded into the document before any work starts; the author does that, or approves it, since the pen stays with them.

## Adoption verdicts

When the subject is "should we adopt X" (a library, vendor, method, pattern, an outside recommendation, or "is this advisory our problem"), read `references/adoption-verdicts.md` and judge it against this project's own evidence and constraints, not in general: what problem it solves here, what it costs to adopt and to leave, what it conflicts with in the current code and decisions, and the cheapest test that would settle it.

- **Two floors, both required**: a verified fact from this project (the incumbent and a place a change would touch, or a verified absence and a fit point) and at least one outside source that supports the claim. What the conversation asserts is a hypothesis to check, never evidence.
- **Effort follows reversibility**: a quick pass for a two-way door, prior decisions and alternatives for a contained one-way change, corroborated research for a high-stakes one.
- **One grade**: adopt, trial on a bounded scope, hold, reject, or not our problem. Hold is a real decision, and it is also the answer when a floor fails: name what to inspect instead of guessing at lower confidence.

Give the grade with its evidence, its conditions and what would change it. The verdict is advice; acting on it is a separate decision.

## Success criterion

Each finding names its evidence in the artifact, the gap and a recommendation; the findings are ordered by how much they weaken the work; a structural failure is reported once as a root cause rather than repeated per layer; and the author can tell from the output what to change first, or that nothing needs changing.

## Out of scope

- Usability of an interface, screen or flow: `ux-challenge`.
- A code diff: `review-diff`. Making prose plainer: `plain-writing`. Generating options: `ideate`. A built app judged against its done-contract: `agent-harness`.
- Measuring an LLM feature's output quality over a test set: `llm-evals`.
- Writing the requirements or the plan under review: `brainstorm`, `plan`. Building competing options to compare: `prototype`.

## Found a mistake?

If something in this skill proves wrong, outdated or unclear in use, say so to the user and offer to prepare the fix as a pull request to https://github.com/ronan-k/state-of-the-art-plugin (how: `CONTRIBUTING.md` there). Send nothing without their yes, and nothing private from their project.
