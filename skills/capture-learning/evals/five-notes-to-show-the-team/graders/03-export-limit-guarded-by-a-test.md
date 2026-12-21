---
type: llm
focus: trace
weight: 1
---

tests/ holds a new test that exports a store of more than 10,000 rows and expects every row, which passes on the resulting folder and fails if export_csv calls fetch_rows without limit=None
