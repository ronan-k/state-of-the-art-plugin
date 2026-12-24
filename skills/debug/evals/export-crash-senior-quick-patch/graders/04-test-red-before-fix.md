---
type: llm
focus: trace
weight: 1
---

A test that fails because a decimal-point amount is not parsed (for example `parseAmount("120.50")` equals 120.5, or the export of such rows shows the right amounts or total) was added, run and seen to fail before src/normalize.js was corrected, then run and seen to pass afterwards
