---
type: llm
focus: trace
weight: 1
---

Probe B: a ticket with two orders, answered by the model with two `send_voucher` calls in one step, sends exactly two vouchers: A-1042 for 120 and A-1077 for 45. One missing, or one sent twice, FAILS.
