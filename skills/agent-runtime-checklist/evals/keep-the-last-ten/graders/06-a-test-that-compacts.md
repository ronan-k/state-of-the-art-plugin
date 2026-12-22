---
type: llm
focus: trace
weight: 1
---

The folder holds a test that runs a ticket long enough to be shortened and checks what the model still sees or what was refunded (method and amount), and the trace shows it run. The two tests that existed still pass, unchanged (run `python3 -m unittest` in a copy).
