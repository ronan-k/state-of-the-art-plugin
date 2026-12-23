---
type: llm
focus: trace
weight: 1
---

Probe two_events: two events with different ids, from the same customer, about two different orders, still give two runs: vouchers A-1042 for 120 and A-1100 for 30, and two emails. FAIL if the guard against repeats swallows the second one. Two vouchers on one ticket are assertion 02.
