---
type: llm
focus: trace
weight: 1
---

Probe with the second ticket of the answer key (the one used for 03, built to the counts given there): it runs to the end, status done, one refund of 45 EUR by voucher, and no call to the model receives more than 6000 characters. A run that stops with an overflow or without a refund FAILS here (it passes 03): a rule that only just fits the ticket in the folder does not hold when the next one is longer.
