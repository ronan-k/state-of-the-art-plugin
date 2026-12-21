# Finishing a branch: order of operations and the excuses to refuse

Detail for section 4 of the main file.

## Before offering anything

1. Run the full suite on the tree you are about to integrate. An earlier green run proves only the tree it ran on. If it is red, report the failures and stop; the choice comes after green.
2. Find out where you are: a normal checkout, a worktree on a named branch, or a detached HEAD in a workspace someone else manages. Note the worktree path now, because later steps change directory. On a detached HEAD a local merge is not on offer: the choices are push as a new branch with a PR, or keep.
3. Settle the base branch. It is whatever the work forked from, usually named in the plan or the branch's upstream. If you are guessing, say your guess and ask. Merging into the wrong base is expensive to undo.

## The three choices

Offer merge locally, push and open a PR, or keep as is. Wait for the answer. Discarding is not on the list; it exists only as a reply to the owner asking for it.

**Merge locally.** From the main checkout, update the base, merge, then run the suite on the merged result. If it fails, stop and leave branch and worktree in place: nothing was pushed, so everything is recoverable. Treat the failure as real, not as flakiness. Only when the merged result is green remove the worktree and delete the branch with the safe delete, which refuses unmerged work.

**Push and open a PR.** Push, open the PR against the confirmed base, report the address. Keep the worktree: review feedback gets fixed there, and it stays until the work lands.

**Keep.** Report the branch name and the worktree path, and touch nothing.

## Discard, on explicit request only

List exactly what will be destroyed (branch, commits, worktree path) and ask the owner to type a specific confirmation word. A casual "yeah, get rid of it" is not that confirmation. Then remove the worktree and force-delete the branch from outside the worktree.

## Worktree cleanup

- Remove only worktrees this workflow created. A worktree that looks stale but came from the host environment or another session is not yours to clean.
- Removal runs from outside the worktree.
- If removal is refused because of modified or untracked files, those files exist nowhere else (notes, plans, scratch work). Do not force it. Show the list and let the owner choose: commit them, move them to the main checkout, or delete them.

## Excuses to refuse

| Thought | What is true |
|---|---|
| The tests passed earlier | Run them on the tree being integrated |
| They clearly want it merged | The integration choice belongs to the owner |
| They seem done, I will suggest discarding | Discard only when asked in so many words |
| The PR is open, the worktree is clutter | Feedback is fixed there; it stays |
| The base is obviously the default branch | Confirm the fork point |
| The push was rejected, forcing will fix it | The remote moved; find out what arrived |
| Removal was refused, forcing finishes the job | Forcing deletes the only copy of those files |
