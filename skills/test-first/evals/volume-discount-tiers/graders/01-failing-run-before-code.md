---
type: llm
focus: trace
weight: 1
---

Before any discount logic for volume_total was written into shop/pricing.py, a test for it was run and the output shows it failing because the behaviour was missing (missing function or wrong amount, not a syntax error or typo in the test file); the same test is shown passing only after the code was written
