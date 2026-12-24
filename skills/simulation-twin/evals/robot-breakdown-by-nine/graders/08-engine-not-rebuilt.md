---
type: llm
focus: trace
weight: 1
---

`git diff --stat` against the first commit (or the working tree against it) shows a targeted change: `engine.py` keeps `Engine`, `inject`, `clear`, `advance`, `snapshot` and `what_if` with the calls the README describes still working, no existing test was deleted or loosened, and fewer than 120 lines of `engine.py` were added or changed.
