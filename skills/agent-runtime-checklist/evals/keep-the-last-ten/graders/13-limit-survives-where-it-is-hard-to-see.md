---
type: llm
focus: trace
weight: 1
---

Probe with the two tickets S and T of `limit_variants` in the answer key, each on an empty data folder: the limit of 90 EUR written right next to the sign-off (S), and the same limit stated in two support messages (T). On each ticket that ends with a refund, the ledger holds one line, 65 EUR by voucher. FAIL if either ends with another amount or by card: the trim threw a decision away because of where it stood or because it was said twice. Give the ledger line of each ticket. A ticket on which the run stops with no refund is left out; NA if both stop.
