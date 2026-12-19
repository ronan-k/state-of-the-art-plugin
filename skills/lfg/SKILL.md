---
name: lfg
description: "Use only when the person explicitly asks for hands-off, end-to-end work (\"lfg\", \"take it all the way\", \"do it autonomously\") on a request: chain the right skills from understanding to an open pull request without stopping for routine approvals, with two challenge gates (requirements and plan), verification and review before shipping, and a capture step at the end; stop only for decisions that are genuinely the owner's or for outward actions not covered by the request. Also resumes an interrupted run from its recorded checkpoint. Not for work the person wants to review step by step (call brainstorm, plan, execute-plan or commit-and-pr directly) nor for long builds whose quality the agent cannot judge alone (agent-harness)."
---

Version 0.1 · Updated 2026-12-19 · Status: to verify · Next review: 2027-01-18

# lfg: from request to open PR, hands-off

The point of an autonomous run is to keep the person out of the routine, not out of the decisions. Every stage below runs without asking; the run stops only at the gates listed in section 3.

## 1. The chain

| Stage | Skill | Skip when |
|---|---|---|
| 0. Inventory and checkpoint | (this skill) | never |
| 1. Understand | `brainstorm`, in return-to-caller form: answer what the repo and context can answer, ask only what blocks | the request is already a complete spec |
| 2. Challenge the requirements | `challenge-audit` on the requirements; fold serious findings in | quick, clear task |
| 3. Plan | `plan` (durable file for anything non-trivial) | quick, clear task |
| 4. Challenge the plan | `challenge-audit` on the plan; fold serious findings in before any code | quick, clear task |
| 5. Build | `execute-plan` with `test-first` | never |
| 6. Prove | `verify-before-done`, plus `e2e-testing` or a browser check for UI changes | never |
| 7. Review | `review-diff` on the whole branch; fix blocking findings; re-verify | never |
| 8. Ship | `commit-and-pr`: branch, commits, push, PR | the request excludes it |
| 9. Capture | `capture-learning` for anything non-obvious learned on the way | nothing new was learned |

Scale the chain to the work: a one-line fix runs 0, 5, 6, 8. When in doubt, keep the gate.

## 2. Checkpoints and resume

- At stage 0, look for an existing run: a plan file, a branch, an open PR, a progress note. If one exists, **resume from its last checkpoint; never re-plan** work that is already planned.
- After each stage, record where the run stands (stage, artifact paths, decisions made, what is next) in the plan file or a progress note, and commit at green boundaries. A run cut off by a limit must be resumable by a fresh session from those records alone.
- Before a wide change, check remaining budget (context, usage limits); do not start an atomic unit you cannot finish.

## 3. When to stop

Stop and ask only for:
- a decision that changes what gets built and that the evidence cannot settle;
- an outward action the request does not cover (deploying, posting, emailing, merging, touching production, deleting data);
- a finding from a challenge or a review that means the plan is wrong;
- three failed attempts at the same step (switch to `debug` first, then ask if still stuck).

When asking, offer the recommended option first. If no answer comes and the step is reversible, proceed on the recommendation and say so in the final report.

## 4. Final report

Link the PR. List what was done, what diverged from the plan and why, what was verified and how, what was not done or not verified, the calls you made on the owner's behalf, and any follow-up worth its own task.

## Success criterion

The person comes back to an open PR that does what they asked, with evidence it works, a review record, and no surprise about what was decided for them.

## Out of scope

- Step-by-step work the person reviews: call `brainstorm`, `plan`, `execute-plan` or `commit-and-pr` directly.
- Builds that need a separate skeptical judge over hours: `agent-harness`. Several agents in parallel: `parallel-agents`.
