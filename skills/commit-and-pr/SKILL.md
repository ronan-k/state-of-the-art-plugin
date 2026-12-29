---
name: commit-and-pr
description: "Use when work must be saved and shared through git: writing a commit message that explains why, choosing what goes in each commit, opening or updating a pull request with a body a reviewer can act on, and deciding how a finished branch is integrated (merge, PR, keep, discard) once its checks pass. Not for reviewing the diff (review-diff), answering PR comments (address-review-feedback), watching a PR until merge (the built-in steward command) nor deciding who reviews (review-policy)."
---

Version 0.3 · Updated 2026-12-22 · Status: active · Next review: 2027-01-20

# Commit and open a PR: make the history explain itself

The diff says what changed. Commit messages and PR bodies are the only place that says why, what was considered, and how it was checked. A reviewer, a future maintainer or an agent rebuilding context months later reads those first.

## 1. Before committing

- **Read the state, then treat it as a snapshot.** Status, branch, recent history, default branch. Untracked files do not show in a diff, so a clean diff is not a clean tree. Branch, remote and PR state can change while you work: re-read them right before each push and each PR creation.
- **Never leave work only on the default branch or a detached HEAD.** Create a branch named after the change without asking, unless the project commits to its default branch by convention.
- **Branching off the default branch has three traps.** The local copy may be stale, so fetch and branch from the fresh remote tip. It may hold unpushed commits: show them and ask whether they come along or stay, because carrying someone's commits into a PR by accident is worse than one question. And uncommitted files may collide with the new base: stop and ask; do not stash or delete them.
- Run the checks that prove the change (`verify-before-done`). Do not commit known-red unless the project's convention says otherwise and the message says so.

## 2. Commits

- **Stage files by name, and name them again on the commit.** Add-everything sweeps in secrets, local settings, build output and debug files. A commit without a path list takes the whole index, including what the owner staged earlier for another purpose. Files the owner asked to leave out stay uncommitted, and the report says so.
- **One logical change per commit**, buildable on its own where possible, so it can be reviewed, reverted or bisected alone. Split by whole files into two or three commits when the concerns are clearly distinct; when it is ambiguous, one commit. Do not force a split by hunks.
- **Follow the repository's convention**: project instructions first, then recent history (prefixes, ticket keys, language, tense). Otherwise a typed prefix and an imperative subject under about 70 characters. When "fix" and "feature" both fit, it is a fix if it remedies broken or missing behaviour; a feature is something nobody could do before. Mark a change as breaking only after the owner confirms.
- **The subject names the outcome**, not the files touched: "Fix double submit on checkout", not "Update checkout file".
- **The body says why** when the subject does not make it obvious: the problem, the decision, alternatives rejected, side effects. Skip what the diff already shows. A question still open for the owner (a figure to confirm, a choice to make) goes in the PR description and the report, not in the commit: history keeps it after it is settled.
- **Keep other people's credit.** Add your commits on top of theirs; do not squash theirs into yours. When your commit carries a person's work that will not land under their name (ported from their branch or patch), add a co-author trailer copied exactly from their commits. Never construct an email; without one, credit them by name in the body. This is for human contributors.
- Add the trailers the project or the user requires, and none it forbids.
- Finish by reading the status again and reporting the commit hashes and subjects.

## 3. Pull request

Full method, sizing, evidence rules and the pre-publish audit: [references/pr-body.md](references/pr-body.md).

- **Know whether a PR already exists before creating one.** A failed query (tool missing, not signed in, offline) means unknown, not none. From a fork, query the base repository, and match the head owner as well as the branch name, since two forks can share a name. Check again just before creating. If a PR exists, new pushes already update it: report it and ask before rewriting its description.
- **Checks must hold for the exact commits being pushed.** Resolve the project's pre-push requirements first, and stop before the push if one is missing or failing. A result can be reused only if its inputs have not changed. Push the current HEAD, not a branch name remembered from earlier.
- **Describe the outcome of the whole range.** Title and opening state what is now different for someone using this, derived from every commit and the final diff, not from the last commit, the branch name or the story of how the work began. Cut any sentence a reader could rebuild from the diff; a list of changed files is the commonest one.
- **Size by what the reviewer still has to work out**, not by line count. A typo gets two sentences and no headings. A small risky change gets a sharp opening, not an essay. A large change gets more selection, not more text.
- **The opening is one idea in one or two sentences**, readable by someone who stops there. Then only sections that each answer a remaining question: why (ticket or plan), design decisions, how it was verified with results, risks, migration and rollback, what is deliberately not done. Write the prose with `plain-writing`.
- **The project's PR template is the structure**; these rules decide what goes inside it.
- **A closing keyword is an action.** Use one only when the PR fully resolves the ticket. Otherwise link it neutrally on its own line.
- **Evidence matches the claim.** Screenshots for rendered UI, before and after when a before image already exists, never a fabricated one. Text output in a code block. Numbers with their bounds. What could not be run is named as not run.
- **Verify what was published.** Pass the body from a file and read it back: some paths publish an empty body and still report success.
- Size: if the PR mixes unrelated changes, split it. Stacked PRs are for when the owner asks; do not propose them, and do not slice one logical change artificially.
- Finish the checks and your own review (`review-diff`) before opening. Use draft status when the owner or the project asks for it or the work is really unfinished. A check you could not run goes in the body; draft status does not say which one.
- Updating an existing PR: rewrite the body to describe the current state, not the history of attempts. Keep its evidence sections, ticket references and contributor credit, and do not apply an edit that changes nothing.

## 4. Integrating a finished branch

Order of operations, worktree cleanup and the excuses to refuse: [references/finishing-a-branch.md](references/finishing-a-branch.md).

- Run the full suite on the tree being integrated. A green run earlier in the session proves an earlier tree. Red means stop; the choice comes after green.
- Confirm the base branch if you are guessing. Merging into the wrong base is expensive to undo.
- Offer three choices and wait: merge locally, push and open a PR, keep as is. The choice is the owner's, even when the answer looks obvious.
- **Do not offer to discard.** Discard only when the owner asks in so many words, then list what will be destroyed and require a typed confirmation word.
- Local merge: merge, test the merged result, and only then delete the branch and its worktree. A failing merged result stops everything with both left in place.
- After a PR or a keep, the worktree stays, because feedback is fixed there. Remove only worktrees this work created. If removal is refused, the files inside exist nowhere else: show them and ask; do not force.

## 5. Outward actions

Pushing, opening a PR and posting are visible to others. Do them when the request covers them; otherwise ask. Never merge without the owner's go. A rejected push means the remote moved: find out what arrived. Force-push only on the owner's explicit request, and never on a shared branch.

## Success criterion

A reviewer understands why the change exists and how it was proven from the PR body alone, every commit contains only files chosen by name and can be reverted on its own without breaking the build, and no work, credit or uncommitted file was lost on the way.

## Out of scope

- Judging the diff: `review-diff`. Replying to comments: `address-review-feedback`. Review policy: `review-policy`.
- Isolated branches for parallel work: `parallel-agents`. Watching CI until merge: the built-in steward command.
- Proving the change works: `verify-before-done`. Prose quality of the body: `plain-writing`.

## Found a mistake?

If something in this skill proves wrong, outdated or unclear in use, say so to the user and offer to prepare the fix as a pull request to https://github.com/ronan-k/state-of-the-art-plugin (how: `CONTRIBUTING.md` there). Send nothing without their yes, and nothing private from their project.
