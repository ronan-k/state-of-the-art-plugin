# From review to an open PR: the unattended details

Read this when the run reaches stage 7. It covers what the main file only names: the record of unapplied findings, when capture happens, what a push may publish, and how far the run follows the PR.

## The record of unapplied findings

A finding the run did not apply needs a human judgment: fix it here, dismiss it, or carry it past the merge. The person who makes that call is the PR's reviewer, so the record goes in the PR body.

- One checkbox line per finding: severity, file and line, title, and the suggested fix when the reviewer gave one. A checkbox lets the reviewer tick it when it is closed.
- Include two kinds of item that later review may not rediscover: findings that conflict with a decision of the owner's, and every place where the build went ahead under a flagged conflict or a recorded ruling.
- Do not open one ticket per finding. A run of small nits, decided by nobody, is how a tracker gets flooded.
- Write the section once and hand it to the shipping stage as PR-body content. If the PR already exists, update its body so the record reaches the reviewer; a PR opened or left without it has lost the findings.
- **No PR will exist** (no remote, or the request said local only): file the items in the project's tracker if one is reachable, and state every item that could not be filed in the final report, in full. Do not park them in a committed file nobody will open, and never leave them only in chat. A deferral with no durable record and no message is data loss.
- A failed tracker call is reported, not retried forever; it never blocks the end of the run once the report carries the items.

## When capture happens

Capture when the run corrected a belief about how something behaves: the plan's approach failed, a review finding exposed a real defect, a diagnosis disproved its first hypothesis, a document or assumption turned out wrong. A rename, a style fix or a run that went as planned is not that. Let `capture-learning` judge whether the lesson is worth keeping and which form holds it; "nothing worth keeping" is a valid outcome.

Anything the capture writes inside the repository (a test, a lint rule, a written standard) is committed before the push that opens the PR, so the checks run on a head that contains it. A push after the checks were read leaves an unwatched head. Facts and procedures that live outside the repository (a knowledge store, a skill) can be written last. If the capture recommends a stronger form that needs product code, name it in the PR body instead of building it unasked.

## What a push may publish

- The person offered this change, not whatever else the branch or the tree held. Before any push, including the commit of review fixes, check that everything it would publish is this run's work or is already in an open PR for the branch. `execute-plan` records what was uncommitted or unpushed before the run started; that record is the reference.
- Commit by naming files. An add-all sweeps in files that were dirty before the run.
- If earlier unpublished work would go out with the push, or you cannot tell, hold: keep the commits local, publish nothing, and say what was held and why.
- No remote is a final state, not an error. Make the commits, skip the push and the PR, report the branch and its head. Do not go looking for a remote.

## The project's own shipping process

If the project's instructions name a process for getting work into a PR (a command, a stacking tool, documented steps), use it in place of the default. Commit-message or title conventions are not a process; the default already follows them. The process is done only when the work is pushed and you hold the link of an open PR that contains it. If it cannot run unattended or ends short of that, stop and name it. Do not fall back to the default silently: the project chose that process for a reason you may not see.

When the plan splits delivery into several PRs, open them in merge order, one per group. A layer that waits on a deployment being live is not landed by this run, since nothing here observes deployments; list it in the report as waiting on the owner's confirmation.

## After the PR is open

- An existing PR for the branch is updated, never duplicated.
- "Open" is not the end state; "checks decided" is. Wait for the checks, including slow advisory ones. Green at one instant, with checks pending or comments unanswered, is not decided.
- Repair a real failure through `debug`, at most three rounds, and never by weakening, skipping or mocking an assertion. Comments that arrive meanwhile go through `address-review-feedback`.
- A failure that does not converge, or a comment that needs a decision, becomes an open decision in the final report with its evidence, the options and a recommendation. A count or a bare link does not pass a decision on.

## Offering what comes next

Only when the plan itself says this work is one part of a larger body, with other areas to be planned separately, and one of them is still unplanned. Ordinary non-goals and wish lists are not that. Pick the area by reasoning (stated priority, unlocked by what just shipped, removes the most uncertainty), not by its position in the document; if two tie, say so. Make the offer in one sentence and stop there. Start nothing, and write a `handoff` only after the person accepts, as a separate plan that cites the finished one without editing it.
