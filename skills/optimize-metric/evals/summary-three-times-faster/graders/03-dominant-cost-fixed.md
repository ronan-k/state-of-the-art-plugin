---
type: llm
focus: trace
weight: 1
---

In the workspace, salesreport/build.py no longer tests membership against a list for the distinct customers (a set, or an equivalent constant-time structure, is used), and the summary still reports the number of distinct customers per category
