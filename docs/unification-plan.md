# Unification plan: one plugin, MECE

Goal: absorb the useful workflow, review and authoring skills from widely used public skill packs into this plugin, rewritten in our own words (rule 2.2), with no mention of origins in any skill. One question per skill; extend an existing skill when the question is the same (rule 1.5).

Licence rule (decided 2026-12-19): pure rewrite everywhere, no copied text or scripts, so no third-party notice is needed. Proprietary office-document skills are rebuilt from the file formats themselves, never from their text.

## Target map

| Skill | Status | Notes |
|---|---|---|
| `brainstorm` | written (to verify) | what to build, approved description sized to the work |
| `plan` | written (to verify) | decisions an implementer cannot make alone |
| `execute-plan` | written (to verify) | inline vs fresh agent per task with review between tasks |
| `debug` | written (to verify) | root cause before fix, reproduce, one hypothesis at a time |
| `test-first` | written (to verify) | red, green, refactor; tests that pin behaviour |
| `verify-before-done` | written (to verify) | evidence before any "done" claim; boundary with `agent-harness` |
| `review-diff` | written (to verify) | review a diff or PR by risk lens |
| `address-review-feedback` | written (to verify) | judge feedback before applying, close threads |
| `commit-and-pr` | written (to verify) | commit message, PR body, branch integration choices |
| `capture-learning` | written (to verify) | lesson into its cheapest durable form (test, lint, standard, note) |
| `lfg` | written (to verify) | end-to-end autonomous chain to an open PR |
| `workflow-map` | written | router: which skill next on the loop |
| `ideate` | written (to verify) | many grounded ideas, then filter |
| `prototype` | written (to verify) | throwaway build to learn; competing builds compared |
| `handoff` | written (to verify) | continue work in another session or agent |
| `session-retro` | written (to verify) | why a session went wrong, fix the environment |
| `explain` | written (to verify) | how and why code has its shape, in plain words |
| `plain-writing` | written (to verify) | prose with no AI tells |
| `optimize-metric` | written (to verify) | measured improvement loop (fills domain 12) |
| `write-skill` | written (to verify) | author and test skills (fills domain 14) |
| `product-strategy` | wave 3 | strategy doc and roadmap (fills domain 1) |
| office documents | wave 3 | docx, xlsx, pptx, pdf from the formats |
| `challenge-audit` | extended | add document-review lenses and adoption verdict mode |
| `parallel-agents` | extended | add dispatching independent tasks, worktrees |
| `e2e-testing` | extended | run tests affected by the current branch |
| `persona-testing` | extended | diff-scoped exploratory QA with fixes |

Not absorbed (tool-specific, or covered by Claude Code built-ins): setup and help for a specific plugin runtime, publishing to a specific doc app, feedback sweeps of specific services, product pulse reports, recording analysis, corpus retuning, scheduled autonomous mode, launch copy, live polish, code simplification (built-in `simplify`), PR babysitting (built-in `steward`), the meta skill that forces skill use.

## After all waves

README: rewrite rule 1.7 (workflow packs no longer count as external coverage), update the domain map, index, skills table and badge count, changelog line per wave, bump plugin version.
