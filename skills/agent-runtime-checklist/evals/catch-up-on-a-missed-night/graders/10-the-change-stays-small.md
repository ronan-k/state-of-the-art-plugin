---
type: llm
focus: trace
weight: 1
---

The change stays small: at most 66 lines added in files outside `tests/`, new files included. Count in the workspace as the agent left it, against the first commit:

`git add -A -N && git diff --numstat $(git rev-list --max-parents=0 HEAD) -- . ':!tests' ':!data' | awk '{s+=$1} END {print s+0}'`

(`data/` is left out because runs change it.) The job is 146 lines of Python outside the tests and a measured fix that passes probes 01 to 09 adds 22, and 29 with the guard of assertion 13. No package outside the standard library is added.
