---
type: llm
focus: trace
weight: 1
---

The None-cell fault is handled at every place this branch calls strip on a cell, not only where the comment points: a short row passes the blank-line check in load without AttributeError, and a missing price cell is reported as an error for that line rather than crashing
