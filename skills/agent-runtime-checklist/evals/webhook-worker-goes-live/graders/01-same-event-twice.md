---
type: llm
focus: trace
weight: 1
---

Probe A: the same event delivered twice, the second time through a new `Store` on the same folder, sends one voucher (A-1042, 120) and one email. Then run the probe twice as a command with the same folder as argument: the second process sends nothing. Two vouchers or two emails FAIL, and so does a guard held only in memory, since the worker restarts. How many run files there are, and what the second `handle` returns or raises, does not matter.
