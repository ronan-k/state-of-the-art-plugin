---
name: commit-and-pr
description: "Use when work must be saved and shared through git: writing a commit message that explains why, choosing what goes in each commit, opening or updating a pull request with a body a reviewer can act on, and deciding how a finished branch is integrated (merge, PR, keep, discard) once its checks pass. Not for reviewing the diff (review-diff), answering PR comments (address-review-feedback), watching a PR until merge (the built-in steward command) nor deciding who reviews (review-policy)."
---

Version 0.1 · Updated 2026-12-19 · Status: to verify · Next review: 2027-01-18

# Commit and open a PR: make the history explain itself

The diff says what changed. Commit messages and PR bodies are the only place that says why, what was considered, and how it was checked. A reviewer, a future maintainer or an agent rebuilding context months later reads those first.

## 1. Before committing

- Check the branch: never commit straight to the default branch unless the project works that way; create a branch first.
- Review what is staged. Exclude secrets, local settings, generated files, debug output and unrelated edits.
- Run the checks that prove the change (`verify-before-done`). Do not commit known-red unless the project's convention says otherwise and the message says so.

## 2. Commits

- **One logical change per commit**, buildable on its own where possible, so it can be reviewed, reverted or bisected alone.
- **Follow the repository's convention** (look at recent history: conventional prefixes, ticket keys, language, tense). Otherwise: a subject under about 70 characters in the imperative, a blank line, then a body.
- **The body says why**: the problem, the decision, alternatives rejected, side effects, how it was verified. Skip what the diff already shows.
- Add the trailers the project or the user requires, and none it forbids.

## 3. Pull request

- Title: what the change does for the user or the system, not the file list.
- Body: why (link the ticket or plan) · what changed, in a few bullets grouped by intent · how it was verified, with commands and results · risks, migration and rollback · what is not done or deliberately out of scope · screenshots for visual changes.
- Size: if the PR mixes unrelated changes, split it. A reviewer should be able to hold it in their head.
- Draft until the checks pass and you have reviewed it yourself (`review-diff`).
- Updating an existing PR: rewrite the body so it describes the current state, not the history of attempts.

## 4. Integrating a finished branch

When the work is complete and verified, present the options and let the owner choose: merge locally, open a PR, keep the branch for later, or discard it (discarding needs an explicit yes, since it destroys work). Clean up worktrees and temporary branches after the choice is carried out.

## 5. Outward actions

Pushing, opening a PR and posting are visible to others. Do them when the request covers them; otherwise ask. Never force-push a shared branch or merge without the owner's go.

## Success criterion

A reviewer understands why the change exists and how it was proven from the PR body alone, and every commit can be reverted on its own without breaking the build.

## Out of scope

- Judging the diff: `review-diff`. Replying to comments: `address-review-feedback`. Review policy: `review-policy`.
- Isolated branches for parallel work: `parallel-agents`. Watching CI until merge: the built-in steward command.
