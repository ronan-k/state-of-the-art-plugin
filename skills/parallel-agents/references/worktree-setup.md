# Worktree setup: checks and commands

Detail for section 9 of the main file. Use the plain-git part only when the harness offers no worktree mechanism of its own and you are not already isolated.

## Am I already isolated?

Compare the git directory of this working tree with the repository's shared git directory, both as resolved absolute paths. Git returns a mix of relative and absolute forms depending on where you stand, so comparing the raw strings gives false answers.

```bash
git rev-parse --absolute-git-dir
(cd "$(git rev-parse --git-common-dir)" && pwd -P)
git rev-parse --show-superproject-working-tree   # prints a path only inside a submodule
```

| Result | Meaning | Do |
|---|---|---|
| Same path | Normal checkout | Go on to create a worktree, with consent |
| Different, third command prints a path | Submodule | Treat as a normal checkout |
| Different, third command prints nothing | Linked worktree | Work in place; report path and branch |

In a linked worktree with a detached HEAD, someone else manages the workspace: a branch will have to be created when the work is finished (`commit-and-pr`). If the task was to isolate an existing ref and you are already isolated, check that ref out here instead of nesting.

## Plain-git fallback, in order

1. Move to the repository root (`git rev-parse --show-toplevel`). Paths below are relative to it; run from a subfolder, the worktree and the ignore rule end up in that subfolder.
2. Pick the folder: the owner's stated choice, else an existing `.worktrees/` (or `worktrees/`), else `.worktrees/`.
3. Check it is ignored, with the trailing slash so a directory-only rule matches before the folder exists: `git check-ignore -q .worktrees/`. If it is not, add the line to `.gitignore` first.
4. Refresh the base: `git fetch origin <base>`. A failure here (no remote, another remote name, a local-only branch) is not a reason to stop; continue from the local ref.
5. Create it, by intent:
   - New work: `git worktree add -b <branch> .worktrees/<branch> origin/<base>`, with a branch name that says what the work is.
   - Existing branch or tag: `git worktree add .worktrees/<name> <ref>`.
   - Pull request: fetch its head into a local branch (`git fetch origin pull/<n>/head:pr-<n>`), then add the worktree on that branch. Working on a detached fetch result strands the commits instead of updating the PR.
6. Enter it, install dependencies, run the tests, and report the full path, the branch and the baseline result.

## When git says no

- **Ref already checked out elsewhere.** Report where. Work there, or, only when a clean separate tree is essential, add a detached worktree at the same commit.
- **Permission or sandbox error.** No isolation was created. Report it and ask; do not retry other locations on your own.
- **Baseline tests fail.** Report the failures before writing any code; going on is the owner's decision.
