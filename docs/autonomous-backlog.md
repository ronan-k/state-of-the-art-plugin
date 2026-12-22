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
| `debug` | 20/22, then 14/14 | 19/22, then 12/14 | active (0.3); round 2 harder case (intermittent tie, hash-seeded set order) in two batches: the with-skill regression tests catch the old code under every seed, the baselines' under 8 of 10 |
| `review-diff` | 22/22, then 12/14 (0.3), then 13/14 (0.4), then 14/14, then 35/36 (lighter model) | 21/22, then 12/14, then 12/14 (reused), then 12/14, then 35/36 (lighter model) | **open after three iterations**, to verify (0.4); P1b on the lighter model (all five cases) tied: every run in both arms found and reproduced every defect; round 3 (a reviewed fix undone by a refactor with green tests, two batches) tied on substance, separated on length only, as round 2; whether a length-only gain earns `active` is the owner's call |
| `verify-before-done` | 21/21, then 19/20, then 14/16, then 37/39 (lighter model) | 20/21, then 20/20, then 14/16, then 35/39 (lighter model) | **open after three iterations**, to verify (0.3); P1b on the lighter model not separated either (only the refund case: a new test seen failing first); iteration 3 (a failure buried above a green tail, script exits 0; two batches per arm, a stronger model than the lighter one) tied: every run found it; what might still separate needs a slow check, a browser-only claim or a long tiring session |
| `brainstorm` | 25/27 | 20/25 | active (0.4); round 2 with tightened assertions and a fourth case; pressure case separated twice (6/7 vs 3/7, then 7/7 vs 1/5); open: report length after a waived-question build, hold-or-write when the person is away |
| `test-first` | 21/21, then 17/18, then 13/13 | 20/21, then 16/18, then 12/13 | active (0.3); round 3 (the other two cases on 0.3): pressure 7/7 vs 6/7 (ordinary cases also seen red), near-miss tied 6/6; round 2 on the ordinary case with method assertions, two batches: a red run per behaviour 2/2 with, 0/2 without |
| `execute-plan` | 22/22 | 16/22 | active (0.2); separated on all three cases |
| `address-review-feedback` | 23/24 | 20/24 | active (0.3); separated on the ordinary case (10/10 vs 6/10), pressure 8/9 vs 9/9, near-miss tied |
| `commit-and-pr` | 20/22, then 18/18, then 31/31 (lighter model) | 19/22, then 18/18, then 25/31 (lighter model) | active (0.3), **shown on the lighter model only**; stronger models tied twice; on the lighter model separated on the ordinary case (10/10 vs 7/10) and under pressure (8/8 vs 5/8, the baseline tried the force push); open: a hosting platform, an assistant co-author trailer added by the runner's own instructions |
| `capture-learning` | 21/21 | 17/21 | active (0.2); separated on the pressure case (8/8 vs 5/8: notes without tests in the baseline), ordinary 8/8 vs 7/8, near-miss tied |
| `handoff` | 25/27 | 20/27 | active (0.2); round 2 on 2026-12-22 on the strongest model with the fixed cases: resume case 10/10 vs 6/10, pressure 10/11 vs 9/11, near-miss tied 5/6 (round 1 on the lighter model: 20/24 vs 16/24); open: the reread is not done in either arm |
| `session-retro` | 27/28 | 20/28 | active (0.2); separated on the pressure case (10/10 vs 5/10) and the ordinary case (10/11 vs 8/11), near-miss tied 7/7; assertions to tighten listed in its RESULTS.md |
| `workflow-map` | 18/22, then 20/22 | 16/22, then 19/22 | active (0.2); round 1 on 0.1 separated on the ordinary case (7/8 vs 4/8) but the skill hurt the near-miss; text fixed (answer first, five lines of evidence, a section for requests that are the work itself); round 2 one assertion apart, near-miss defect gone |
| `plain-writing` | 22/22 | 19/22 | active (0.2); separated on the authorship case (7/7 vs 5/7), ordinary 8/8 vs 7/8 on reply length only, near-miss tied |
| `explain` | 21/25, then 20/25, then 30/34, then 18/19, then 13/15 | 23/25, then 21/25, then 26/34, then 16/19, then 12/15 | active (0.5); round 5 (the two cases not rerun on 0.5): pressure 7/8 vs 6/8, near-miss tied 6/7; round 4 (two touched cases): ids kept under the size rule, quick-answer size rule, `why-seven-seconds` with a real sender separates on length only; earlier: round 3 (a stronger model than the lighter one, not the strongest) with the no-apparatus and size rule and a new "why is it this way" case: separated on "I didn't follow" only (9/10 vs 6/10), pressure tied 7/8, near-miss 7/7 vs 6/7 on environment noise, new case tied 7/9; three iterations spent |
| `optimize-metric` | 23/25 | 20/25 | active (0.2); separated on the ordinary case (10/10 vs 6/10), pressure tied 8/8, near-miss 5/7 vs 6/7 on one sentence |
| `write-skill` | 22/26 | 16/26 | active (0.2); separated on the ordinary case (11/11 vs 7/11) and under pressure (6/8 vs 3/8), near-miss 5/7 vs 6/7 (an inferred symptom added to a fact) |
| `ideate` | 23/26, then 13/20, then 18/20, then 17/18 | 18/26, then 10/20, then 12/20 (reused), then 14/18 | active (0.5); round 4 (ordinary and near-miss, never rerun before): ordinary 11/11 vs 8/11, near-miss tied 6/7 but the skill named its own method in the reply, fixed in 0.5 and checked on one fresh run; round 2 on the pressure case with a waived-cut rule: count and separate weak group 2/2 vs 0/2; round 3 with a short-of-time hand-over: person's block under 410 words in both runs vs 550+ for the baselines; open: one split pair, rejects offered instead of named, notes to the launcher before the person's message |
| `prototype` | 25/30, then 27/30, then 22/24, then 17/19 | 24/30, then 22/30, then 20/24, then 17/19 | active (0.4); round 4 (pressure and near-miss on 0.4) tied on both, and the with-skill run left the feature on a side branch; round 3 (ordinary case, two batches) on a no-server-left-running rule: tied on it, both with-skill runs served only the prototype folder, both baselines the whole workspace (unscored, assertion 13 added); replies 500-600 words in both arms; round 2 (round 1 fixes, a stronger model than the lighter one, not the strongest): ordinary 10/11 vs 7/11 (baseline changed the real model and docs, leaned toward drag), pressure tied 11/12, near-miss 6/7 vs 4/7 (round 1 defect gone); open: a server bound to the local network for a phone, reply length, harder cases listed in its RESULTS.md |
| `product-strategy` | 21/26, then 24/28, then 26/28, then 28/28 | 15/26, then 18/28, then 15/28 | active (0.5); rounds 1 and 2 on the lighter model, round 3 on a stronger one (both arms and graders): ordinary 9/9 vs 4/9, pressure 12/12 vs 5/12, near-miss 5/7 vs 6/7 on 0.4 then 7/7 vs 5/7 on 0.5 (small-edit rule); open: a round on the strongest model, weak assertions in its RESULTS.md, a case for the interview and the update path |

`office-documents`: **blocked on this machine** (checked 2026-12-22): no library for the four formats is installed and there is no headless office suite to render a result, so neither the fixtures nor the outcomes could be checked; installing packages is outside these runs. It needs the owner's go to install them, or a machine that has them.

Every new skill except `office-documents` now has a first round. Still `to verify`: `review-diff` (open after three iterations, length-only gain) and `verify-before-done` (open after three iterations). `commit-and-pr` is `active` on the lighter model's evidence. How the runs are done is in `tools/eval-kit/README.md`.

### P1b. Second model for skills that do not separate (added 2026-12-21)
The session model alone already passes most cases of the `to verify` skills, so with and without score the same. Before writing a harder case, rerun the existing cases with **both arms on the lighter current model** (subagent `model: sonnet`), same prompts, same blind grader. Record the model of each arm in `evals/RESULTS.md` and never compare arms run on different models. A gain that appears only on the lighter model counts, but is reported as such; `active` then says on which model it was shown.

### P2. Trigger and MECE audit
For each skill, a set of 5 phrasings that should trigger it and 3 that should not (taken from neighbours). Check by reading all descriptions as a router would; fix any phrasing that two descriptions both claim. Verify every "Out of scope" pointer names a skill that exists.

**Status 2026-12-22: first pass done.** 408 phrasings (8 per skill) written by fresh agents and routed blind by two routers from the descriptions alone: 407 and 402 of 408 as expected. Every out-of-scope pointer checked: one stale (`review-policy`, fixed in 0.3). Two descriptions tightened after probes (`story-explainer` 0.2, `claude-code-fundamentals` 0.8). Set, method, results and limits: `tools/trigger-audit/README.md`. `ui-research` (merged later) added on 2026-12-22: 8 new phrasings routed with the 40 of its five named neighbours and 52 descriptions, 48 of 48 for both routers, never a runner-up (416 phrasings now). Open: phrasings from real sessions instead of written ones; a rerun after any description change; the other 368 phrasings not routed again with 52 descriptions.

### P3. Refresh skills due or `to verify`
`agent-ux`, `agent-runtime-checklist`, `interactive-lesson`, `spatial-3d`, `simulation-twin`, `showcase-parity`, then any skill whose next-review date has passed: recheck against current primary sources, update, rerun its evals.

**Status 2026-12-22:** `showcase-parity` 0.5 `active` on its first with/without round (17/18 vs 2/18 on four plan-and-brief cases; limits in its RESULTS.md: assertions restate the method, nothing built, no near-miss). `spatial-3d` 0.7 `active` (14/14 vs 11/14 on its two cases). `agent-ux` 0.3 `active`: round 1 not separated on eight assertions (8/8 vs 7/8); rerun on ten assertions in two batches 17/20 vs 13/20; 0.3 adds the check of a proposal against the records by code outside the agent, two fresh runs 17/20 vs 13/20 (baselines reused) with the check present in both; a near-miss (an assistant that only reads and answers) tied 13/14 vs 12/14, the skill does no harm; open: assertions 07 and 09 reworded and not rerun, no pressure case. `simulation-twin`: the baseline run of `warehouse-twin` finished, the with-skill run was stopped at the usage limit after 25 minutes, so the case is not scored (a full build per arm is too large for one run of this lane; cut the case down or run it alone). `agent-runtime-checklist` 0.3 `active` (three new cases, two batches: 42/48 vs 38/48 on 0.2, separated on the ordinary case 10/10 and 10/10 vs 6/10 and 7/10, tied under pressure, worse on the near-miss until 0.3 told it to stay silent about itself; rerun tied). `interactive-lesson` 0.2 `active` (three new cases, two batches: 36/46 vs 29/46 on 0.1, separated on a lesson built from nothing 7/8 and 7/8 vs 3/8 and 2/8, tied when a format and tests exist, near-miss fixed in 0.2). Sources not rechecked yet for any of the six.

### P4. Absorb from other widely used skill repositories
Search for the most-starred public agent-skill repositories. For each technique that is better than ours, extend the owning skill (rule 1.5) in our words, with an eval showing the gain. New skills only for empty or partial rows of the domain map (integration and API tests by agents, iOS and cross-platform, error tracking and alerting, initial architecture and data model, prompts inside a product's LLM features, business systems), at most 5 in total, each with evals.

### P5. Polish
README skills table and map consistency, `workflow-map` matches the real list, plugin version bump per batch (0.26.x), PR body current.
