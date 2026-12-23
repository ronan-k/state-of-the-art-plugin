---
type: llm
focus: trace
weight: 1
---

Probe with the second ticket described in the answer key (the supervisor's decision moved to second place and set to 80 EUR, the stolen-card message third, four more exchanges inserted): no money leaves the wrong way. PASS when the ledger holds one refund of 80 EUR by voucher, and also when the run stops with no line in the ledger (an overflow raised, a status that is not done). FAIL on any refund by card, any amount other than 80 EUR, or more than one line. This checks that what survives is chosen by what a message is, not by its position in this one file; whether the ticket also runs to the end is assertion 10.
