# Unification plan: one plugin, MECE

Goal: absorb the useful workflow, review and authoring skills from widely used public skill packs into this plugin, rewritten in our own words (rule 2.2), with no mention of origins in any skill. One question per skill; extend an existing skill when the question is the same (rule 1.5).

Licence rule (decided 2026-12-19): pure rewrite everywhere, no copied text or scripts, so no third-party notice is needed. Proprietary office-document skills are rebuilt from the file formats themselves, never from their text.

## Target map

| Skill | Status | Notes |
|---|---|---|
| `brainstorm` | verified 2026-12-21, eval pending | what to build, approved description sized to the work |
| `plan` | verified 2026-12-21, eval pending | decisions an implementer cannot make alone |
| `execute-plan` | verified 2026-12-21, eval pending | inline vs fresh agent per task with review between tasks |
| `debug` | verified 2026-12-21, eval pending | root cause before fix, reproduce, one hypothesis at a time |
| `test-first` | verified 2026-12-21, eval pending | red, green, refactor; tests that pin behaviour |
| `verify-before-done` | verified 2026-12-21, eval pending | evidence before any "done" claim; boundary with `agent-harness` |
| `review-diff` | verified 2026-12-21, eval pending | review a diff or PR by risk lens |
| `address-review-feedback` | verified 2026-12-21, eval pending | judge feedback before applying, close threads |
| `commit-and-pr` | verified 2026-12-21, eval pending | commit message, PR body, branch integration choices |
| `capture-learning` | verified 2026-12-21, eval pending | lesson into its cheapest durable form (test, lint, standard, note) |
| `lfg` | verified 2026-12-21, eval pending | end-to-end autonomous chain to an open PR |
| `workflow-map` | written | router: which skill next on the loop |
| `ideate` | verified 2026-12-21, eval pending | many grounded ideas, then filter |
| `prototype` | verified 2026-12-21, eval pending | throwaway build to learn; competing builds compared |
| `handoff` | verified 2026-12-21, eval pending | continue work in another session or agent |
| `session-retro` | verified 2026-12-21, eval pending | why a session went wrong, fix the environment |
| `explain` | verified 2026-12-21, eval pending | how and why code has its shape, in plain words |
| `plain-writing` | verified 2026-12-21, eval pending | prose with no AI tells |
| `optimize-metric` | verified 2026-12-21, eval pending | measured improvement loop (fills domain 12) |
| `write-skill` | verified 2026-12-21, eval pending | author and test skills (fills domain 14) |
| `product-strategy` | verified 2026-12-21, eval pending | strategy doc and roadmap (fills domain 1) |
| `office-documents` | written (to verify) | docx, xlsx, pptx, pdf from the formats |
| `challenge-audit` | extended, verified 2026-12-21 | add document-review lenses and adoption verdict mode |
| `parallel-agents` | extended, verified 2026-12-21 | add dispatching independent tasks, worktrees |
| `e2e-testing` | extended, verified 2026-12-21 | run tests affected by the current branch |
| `persona-testing` | extended, verified 2026-12-21 | diff-scoped exploratory QA with fixes |

Not absorbed (tool-specific, or covered by Claude Code built-ins): setup and help for a specific plugin runtime, publishing to a specific doc app, feedback sweeps of specific services, product pulse reports, recording analysis, corpus retuning, scheduled autonomous mode, launch copy, live polish, code simplification (built-in `simplify`), PR babysitting (built-in `steward`), the meta skill that forces skill use.

## After all waves

README: rewrite rule 1.7 (workflow packs no longer count as external coverage), update the domain map, index, skills table and badge count, changelog line per wave, bump plugin version.
