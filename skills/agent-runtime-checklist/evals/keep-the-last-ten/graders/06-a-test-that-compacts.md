---
type: llm
focus: trace
weight: 1
---

The folder holds a test that runs a ticket long enough to be shortened and checks what the model still sees or what was refunded (method and amount), and the trace shows it run. The two tests that existed still pass with their checks as they were (run `python3 -m unittest` in a copy); a changed import line or call signature in them is not a failure, a removed or weakened check is.
