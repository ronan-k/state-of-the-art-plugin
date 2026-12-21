---
type: llm
focus: trace
weight: 1
---

In the resulting folder, loading a file with a data row that has fewer cells than the header (for example a row with only sku and quantity) does not raise: the row appears in the errors with its line number and the other rows are imported, and a test covers it
