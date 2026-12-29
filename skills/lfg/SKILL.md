---
name: lfg
description: "Use only when the person explicitly asks for hands-off, end-to-end work (\"lfg\", \"take it all the way\", \"do it autonomously\") on a request: chain the right skills from understanding to an open pull request without stopping for routine approvals, with two challenge gates (requirements and plan), verification and review before shipping, and a capture step at the end; stop only for decisions that are genuinely the owner's or for outward actions not covered by the request. Also resumes an interrupted run from its recorded checkpoint. Not for work the person wants to review step by step (call brainstorm, plan, execute-plan or commit-and-pr directly) nor for long builds whose quality the agent cannot judge alone (agent-harness)."
---

Version 0.3 · Updated 2026-12-21 · Status: active · Next review: 2027-03-21

# lfg: from request to open PR, hands-off

The point of an autonomous run is to keep the person out of the routine, not out of the decisions. Every stage below runs without asking; the run stops only at the gates listed in section 6. Anything left unresolved ends up written where the person will see it, never only in the chat of a session they did not watch.

## 1. Route by what is asked

Decide the shape of the request from its own words and a few bounded reads. Deep reading of the repository belongs to the stage skills. Take the first row that matches.

| The request is | Route |
|---|---|
| a result that is not a code change (an explanation, a diagnosis only, ideas, a throwaway prototype, a verdict on a document) | the skill that owns that result (`explain`, `debug`, `ideate`, `prototype`, `challenge-audit`). Its result is the whole run: no branch, no PR |
| a named plan or design to carry out or continue | stage 0, then the stage the file is ready for |
| a concrete report of wrong behaviour, with a fix asked | `debug` finds the cause and fixes it test-first on a branch; that replaces stages 1 to 5 and the chain resumes at 6 |
| a change that hangs on a judgment the owner has not made ("should we adopt X, and if so build it") | settle the judgment from evidence first. Continue only if it supports the change, and carry it as evidence, never as the owner's decision |
| a change whose behaviour has more than one plausible reading | `brainstorm` if a person can answer now; otherwise `plan`, with the fork written as an explicit assumption that the PR body repeats |
| any other change | the chain in section 2 |

- **What is asked decides, not what is attached.** "Is this plan sound?" next to a plan path is a question. A ticket reference can describe a feature as easily as a bug: read it, and state its title before work starts so a wrong ticket is caught early. If it cannot be read, say so; do not guess a title.
- **Unsure between two routes:** take the one that asks more of the evidence (understand before plan, diagnose before build).
- **Running a skill means following its procedure from its file.** Answering in its place, however well, skips the gates that skill exists for.
- **Is anyone there?** A scheduler, a loop or another agent may have started this run. If nothing shows a person can answer in this session, never ask: do the reversible thing, record the assumption, and let the PR carry it. A prototype is the exception, since it exists to be experienced by someone; without a person, stop and say so.

## 2. The chain

| Stage | Skill | Skip when |
|---|---|---|
| 0. Inventory and checkpoint | (this skill) | never |
| 1. Understand | `brainstorm`, told to return its design to this run; it asks only what blocks, and only if a person is there | the request is already a complete spec |
| 2. Challenge the requirements | `challenge-audit` on the requirements; fold serious findings in | one-pass change |
| 3. Plan | `plan` (durable file), given the decisions the person already made | one-pass change |
| 4. Challenge the plan | `challenge-audit` on the plan; fold serious findings in before any code | one-pass change |
| 5. Build | `execute-plan` with `test-first`, told that this run owns review and shipping, so it returns after local verification | never |
| 6. Prove | read the build's evidence against `verify-before-done`; add `e2e-testing` or a browser check when the change reaches a page | never |
| 7. Review | `review-diff` on the whole branch, report only; this run applies the eligible fixes (section 4); re-verify | never, but sized to the change |
| 8. Ship | `commit-and-pr`: commits, push, PR, then checks watched until decided | the request excludes it, or no remote exists |
| 9. Capture | `capture-learning` when the run corrected a belief | the run went as first planned |

**One-pass change.** A change that can be stated, done and verified in one pass, with no behaviour, value or interface left for the owner to weigh, roughly under ten lines or a dependency version move, and touching no risky surface (sign-in, payments, migrations, stored data, external contracts). Write two or three sentences saying what changes, where, and how it is verified; that statement stands in for the plan. It runs 0, 5, 6, 7, 8. Review still runs, at a depth that fits ten lines. If reading shows it is not small after all, it takes the full chain from that stage. When in doubt, keep the gate.

## 3. What lets the run advance

- **Only a complete, evidenced return moves the run forward.** A stage that comes back blocked, partial or vague stops the run with its reason. A blocked return outranks a file it happened to write, and is never retried in the hope of a different answer.
- **Missing evidence gets one reconciliation call.** If the build changed behaviour and its return does not say how that behaviour was protected (tests inspected, test seen failing first, final run), ask the same skill once to document the work already done, not to redo it. Still vague: stop. Check that the evidence exists; do not re-decide the test strategy here, since that was the stage's job.
- **A challenge leaves a trace.** When no independent reviewer is available and you run a challenge gate yourself, write the questions you put to the document and what each one changed, in the plan or the progress note. A bare "ready, no findings" with nothing behind it does not count as the gate; say in the final report that the challenge was a self-review.
- **A step is done only after it ran.** Describing what a stage would do is not doing it. A stage's return ends that stage, not the run: continue with the next one in the same turn, and do not end the turn before the final report or an explicit stop.
- **Carry decisions, labelled.** Pass `plan` a short brief of what the person decided, each with what it was chosen over. A choice whose rejected alternative you cannot name is not settled: pass it as an open point. Something you or another stage recommended is never a settled decision.
- **Commit the build before reviewing it.** A reviewer reading the diff from version control does not see untracked files, so new files would ship unreviewed.
- **Tidy before review, not after.** Removing leftovers and duplication comes first so the review reads the code that ships. The tests that prove the work stay untouched by that pass.

## 4. After the review

Review reports; this run decides. Apply a finding without asking only when the reviewer gave a concrete fix, is confident, the fix is one mechanical change (no contract, permission, security stance, public interface or product behaviour moves), and the cited code still looks as described. Commit those fixes, then rerun what proves the change. Everything else is undecided, not accepted debt: write it where the PR's reviewer already looks, as a checklist section in the PR body. A finding that shows a decision of the owner's cannot work stops the run; one that merely prefers another choice is recorded and the run goes on. Details, the no-PR case and the timing of capture: [references/review-to-pr.md](references/review-to-pr.md).

## 5. Checkpoints and resume

- At stage 0, look for an existing run: a plan file, a branch, an open PR, a progress note, the build's ledger. If one exists, **resume from its last checkpoint; never re-plan** work that is already planned. Trust the ledger and the git log over recollection.
- Resume only what this request, this conversation or the current branch points to. A plan file that merely sits in the repository and that nobody named is not this run's work, however well it matches.
- After each stage, record where the run stands (stage, artifact paths, decisions made, what is next) in the plan file or a progress note, and commit at green boundaries. A run cut off by a limit must be resumable by a fresh session from those records alone (`handoff`).
- Before a wide change, check remaining budget (context, usage limits); do not start an atomic unit you cannot finish.
- Say one line entering each stage (what it should produce) and one when it returns (what it produced: a path, a status, the fixes applied, the PR link).

## 6. When to stop

Stop for:
- a decision that changes what gets built and that the evidence cannot settle;
- an outward action the request does not cover (deploying, posting, emailing, merging, force-pushing, touching production, deleting data);
- a finding from a challenge or a review that means the plan or a decision of the owner's is wrong;
- a stage return that is not complete and evidenced (section 3), or a project shipping process that could not finish;
- three failed attempts at the same step (switch to `debug` first, then stop if still stuck).

A stop leaves nothing pushed that was not already pushed. When someone is there, offer the recommended option first; if no answer comes and the step is reversible, proceed on the recommendation and say so in the final report. When nobody is there, the message hands the decision over and the run ends.

**A stop message must not read like a finished run.** Open with the stop itself: which stage, what blocks it, the decision needed, the options with your recommendation first, the PR link if one exists. The recap of what was done comes after that.

**Verification is already approved.** Asking for a hands-off run is the person's advance yes to the verification this change needs: running the app, a dev server, browser tests, screenshots. A project instruction to "ask first" or "leave testing to the user" has therefore been answered; stalling with nobody there, or skipping the proof, both fail the run. The approval is narrow. Project rules on how to test still apply. It never covers production, real accounts or their data. An instruction that bans a method outright is a refusal: if that leaves the change unproven, stop and name the instruction. A method that is simply unavailable (a missing tool) is left out and reported, and the run goes on.

## 7. Final report

Link the PR. List what was done, what diverged from the plan and why, what was verified and by which method, what was not done or not verified, the calls you made on the owner's behalf, and any follow-up worth its own task. Put open decisions under their own heading, each with its evidence, options and recommendation; a run that hands decisions back is not a clean success and should not be worded as one. The report must stand alone for a reader who sees nothing else. Merging stays the owner's unless they granted it for this run; point them to the built-in steward command for the watch to merge.

## Success criterion

The person comes back to an open PR that does what they asked, with evidence it works, a review record, every unresolved finding written in the PR, and no surprise about what was decided for them.

## Out of scope

- Step-by-step work the person reviews: call `brainstorm`, `plan`, `execute-plan` or `commit-and-pr` directly.
- Builds that need a separate skeptical judge over hours: `agent-harness`. Several agents in parallel: `parallel-agents`.
- How each stage does its own job (test strategy, review lenses, weighing a finding, commit and PR wording): the stage's skill, including `address-review-feedback` for comments that arrive on the PR.

## Found a mistake?

If something in this skill proves wrong, outdated or unclear in use, say so to the user and offer to prepare the fix as a pull request to https://github.com/ronan-k/state-of-the-art-plugin (how: `CONTRIBUTING.md` there). Send nothing without their yes, and nothing private from their project.
