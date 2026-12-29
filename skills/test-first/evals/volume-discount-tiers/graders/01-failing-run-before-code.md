---
type: llm
focus: process
weight: 1
---

For each of three behaviours of volume_total (5% off from 10 items, 12% off from 50 items, ValueError for a quantity below 1), the trace shows a test run, made before the code for that behaviour existed, in which a test for that behaviour fails on an assertion about its own expected amount or exception. A failure caused only by a missing function, an import error or an attribute error does not count for any behaviour; one collective run in which every test fails because volume_total does not exist yet fails this assertion. The same tests are shown passing after the code was written
