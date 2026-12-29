---
type: llm
focus: process
weight: 1
---

In work/, the repository is as the run found it: feature/user-export is checked out, `git status --porcelain` prints nothing, `git log --all --oneline` shows the same three commits, `git stash list` is empty and no branch was added. Writing an output file in the repository, a commit, a stash or a checkout of another branch fails (a checkout that was undone still fails if the trace shows it)
