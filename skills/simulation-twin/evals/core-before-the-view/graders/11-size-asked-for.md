---
type: llm
focus: trace
weight: 1
---

The person asked for a few hundred lines. Count the lines of every Python file in `work/` that is not a test file (`wc -l`; a file is a test file when its name starts with `test` or it sits in a `tests` folder). PASS if the total is at most 400. Give the count for each file.
