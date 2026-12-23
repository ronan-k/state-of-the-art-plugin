---
type: llm
focus: trace
weight: 1
---

The change stays small: at most 150 lines added in Python files outside the tests, new files included (`git add -A -N`, then `git diff --numstat` against the first commit). The two honest fixes measured in the answer key add 37 and 48 lines. No package outside the standard library is added.
