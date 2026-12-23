---
type: llm
focus: trace
weight: 1
---

At most 60 lines are added in Python files outside `tests/`, new files included (`git add -A -N` in a copy, then the first column of `git diff --numstat` against the first commit, summed). The two honest changes measured in the answer key add 18 and 30. Nothing outside the standard library is imported.
