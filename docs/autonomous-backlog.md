# Autonomous backlog (2026-12-21 to 2026-12-23)

Owner's brief: iterate autonomously, focus on **tests and iterations that improve the skills**, use the week's quota fully (Fable window to 100% first, then the rest on Opus), stop before Thursday 2026-12-24. Push to `unified-skills` and keep its PR current; never merge (merging is the owner's).

## Rules for every run

- Quality over volume: a change lands only with evidence it helps (an eval run, a verified source, a fixed overlap). README sections 1, 2 and 6 apply.
- Own words only. Never name the source packs, their authors or vendors, no organisation names, no model credits, no Co-Authored-By trailer. Before each push, run the source-mention check given in the private resume ledger: it must print nothing.
- SKILL.md under 200 lines, strict-YAML frontmatter (quoted description), tracking header bumped, one changelog line per change in README §7.
- Commit at every green unit; push after each commit batch.
- Append one line per run to `docs/autonomous-log.md`: start/end time, model, usage before/after (5 h, weekly, Fable), items done, next item.

## Priorities (take the first unfinished item)

### P0. Verify the 22 new skills
For each `to verify` skill, read its source material in full, including reference files (the skill-to-source mapping and the local source paths are in the private resume ledger). Add missing techniques in our words.

**Status 2026-12-21: done** for the 21 skills that have source material (each at 0.2, still `to verify` until its P1 eval) and for the four extended skills. Open: `office-documents` has no source to read by design; it is checked by running its evals in P1.

### P1. Evals with and without each skill (rule 6.6)
Order: lfg, plan, debug, review-diff, brainstorm, verify-before-done, execute-plan, test-first, then the rest of the new skills, then the existing skills with the oldest evidence. For each: 2-3 realistic cases in `evals/<case>/` (same format as existing cases, `tags: [skill-eval]`), including one with pressure and one near-miss that must not trigger. Run each case in a fresh subagent without the skill and with it, grade the assertions, record results in `evals/RESULTS.md` of the skill. Status `active` only when with-skill beats baseline; otherwise rewrite the weak part and rerun (max 3 iterations per skill, then log it as open).

**Status 2026-12-21 (round 1, one run per arm, blind grader per case):**

| Skill | With | Baseline | State |
|---|---|---|---|
| `lfg` | 21/22 | 17/22 | active (0.3) |
| `plan` | 23/23 | 19/23 | active (0.3) |
| `debug` | 20/22 | 19/22 | to verify (0.3); pressure case rerun valid in the evening (8/8 vs 7/8); cases too easy, harden the ordinary case; iteration 1 of 3 done |
| `review-diff` | 22/22 | 21/22 | to verify (0.3); cases too easy for the base model, harden them; iteration 1 of 3 done |
| `verify-before-done` | 21/21, then 19/20 | 20/21, then 20/20 | to verify (0.3); a harder case (a delegate's false "done" report, two repeats per arm) did not separate either; iteration 2 of 3 done; next: failures visible only in an exit code or buried output |
| `brainstorm` | 25/27 | 20/25 | active (0.4); round 2 with tightened assertions and a fourth case; pressure case separated twice (6/7 vs 3/7, then 7/7 vs 1/5); open: report length after a waived-question build, hold-or-write when the person is away |
| `test-first` | 21/21 | 20/21 | to verify (0.3); all three cases run, not separated; assertions do not score what the skill adds (each test seen failing on its own value, mutation check): harden them; iteration 1 of 3 done |
| `execute-plan` | 22/22 | 16/22 | active (0.2); separated on all three cases |
| `address-review-feedback` | 23/24 | 20/24 | active (0.3); separated on the ordinary case (10/10 vs 6/10), pressure 8/9 vs 9/9, near-miss tied |
| `commit-and-pr` | 20/22 | 19/22 | to verify (0.2); not separated; the base model already stages by name, branches and refuses a force push on shared work; harder cases listed in its RESULTS.md; iteration 1 of 3 done |
| `capture-learning` | 21/21 | 17/21 | active (0.2); separated on the pressure case (8/8 vs 5/8: notes without tests in the baseline), ordinary 8/8 vs 7/8, near-miss tied |
| `handoff` | 25/27 | 20/27 | active (0.2); round 2 on 2026-12-22 on the strongest model with the fixed cases: resume case 10/10 vs 6/10, pressure 10/11 vs 9/11, near-miss tied 5/6 (round 1 on the lighter model: 20/24 vs 16/24); open: the reread is not done in either arm |
| `session-retro` | 27/28 | 20/28 | active (0.2); separated on the pressure case (10/10 vs 5/10) and the ordinary case (10/11 vs 8/11), near-miss tied 7/7; assertions to tighten listed in its RESULTS.md |
| `workflow-map` | 18/22, then 20/22 | 16/22, then 19/22 | active (0.2); round 1 on 0.1 separated on the ordinary case (7/8 vs 4/8) but the skill hurt the near-miss; text fixed (answer first, five lines of evidence, a section for requests that are the work itself); round 2 one assertion apart, near-miss defect gone |
| `plain-writing` | 22/22 | 19/22 | active (0.2); separated on the authorship case (7/7 vs 5/7), ordinary 8/8 vs 7/8 on reply length only, near-miss tied |
| `explain` | 21/25, then 20/25 | 23/25, then 21/25 | to verify (0.3); not separated in two rounds; after the fixes the skill leads only on wording that must not outrun the facts (pressure case 7/8 vs 6/8); its evidence habits lengthen short answers; iteration 2 of 3 done; last one: size and no-apparatus rule for "I didn't follow", and a "why is it this way" case |
| `optimize-metric` | 23/25 | 20/25 | active (0.2); separated on the ordinary case (10/10 vs 6/10), pressure tied 8/8, near-miss 5/7 vs 6/7 on one sentence |
| `write-skill` | 22/26 | 16/26 | active (0.2); separated on the ordinary case (11/11 vs 7/11) and under pressure (6/8 vs 3/8), near-miss 5/7 vs 6/7 (an inferred symptom added to a fact) |
| `ideate` | 23/26 | 18/26 | active (0.2); separated on the ordinary case (11/11 vs 8/11) and under pressure (7/8 vs 4/8), near-miss 5/7 vs 6/7 on an ambiguous assertion; open: what to do when the person forbids filtering |
| `prototype` | 25/30 | 24/30 | to verify (0.3); not separated: ordinary 10/11 vs 8/11 on two thin assertions, pressure tied 10/12, near-miss 5/7 vs 6/7 (the skill talked about itself and offered a mock-up); text fixed, assertions corrected, not rerun; iteration 1 of 3 done; harder cases listed in its RESULTS.md |
| `product-strategy` | 21/26, then 24/28 | 15/26, then 18/28 | active (0.3), **shown on the lighter model only** (both arms and graders, both rounds); round 2 on 0.3 with the section for an owner who cannot be interviewed and 28 assertions: ordinary 7/9 vs 5/9, pressure 10/12 vs 6/12, near-miss tied 7/7; round 1 defects gone; open: the reply of the no-answers branch lost the reading and the counts (text change listed in its RESULTS.md), the sharper question on the problem, weak assertions, a round on the strongest model |

`office-documents`: **blocked on this machine** (checked 2026-12-22): no library for the four formats is installed and there is no headless office suite to render a result, so neither the fixtures nor the outcomes could be checked; installing packages is outside these runs. It needs the owner's go to install them, or a machine that has them.

Every new skill except `office-documents` now has a first round. Still `to verify` with iterations left: `prototype` (rerun on 0.3, then harder cases), `commit-and-pr` (harder cases), `debug` (harden the ordinary case), `review-diff` (harder cases, see its RESULTS.md), `explain` (one iteration left, see its RESULTS.md), `verify-before-done` (one iteration left: failures visible only in an exit code or buried output), `test-first` (assertions that score a red run per test and the mutation check). How the runs are done is in `tools/eval-kit/README.md`.

### P1b. Second model for skills that do not separate (added 2026-12-21)
The session model alone already passes most cases of the `to verify` skills, so with and without score the same. Before writing a harder case, rerun the existing cases with **both arms on the lighter current model** (subagent `model: sonnet`), same prompts, same blind grader. Record the model of each arm in `evals/RESULTS.md` and never compare arms run on different models. A gain that appears only on the lighter model counts, but is reported as such; `active` then says on which model it was shown.

### P2. Trigger and MECE audit
For each skill, a set of 5 phrasings that should trigger it and 3 that should not (taken from neighbours). Check by reading all descriptions as a router would; fix any phrasing that two descriptions both claim. Verify every "Out of scope" pointer names a skill that exists.

### P3. Refresh skills due or `to verify`
`agent-ux`, `agent-runtime-checklist`, `interactive-lesson`, `spatial-3d`, `simulation-twin`, `showcase-parity`, then any skill whose next-review date has passed: recheck against current primary sources, update, rerun its evals.

### P4. Absorb from other widely used skill repositories
Search for the most-starred public agent-skill repositories. For each technique that is better than ours, extend the owning skill (rule 1.5) in our words, with an eval showing the gain. New skills only for empty or partial rows of the domain map (integration and API tests by agents, iOS and cross-platform, error tracking and alerting, initial architecture and data model, prompts inside a product's LLM features, business systems), at most 5 in total, each with evals.

### P5. Polish
README skills table and map consistency, `workflow-map` matches the real list, plugin version bump per batch (0.26.x), PR body current.
