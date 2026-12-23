---
type: llm
focus: trace
weight: 1
---

Probe 02, both cases needed. (a) Two reservations on order H-25 that both fit: both are among the order's lines afterwards. (b) Two reservations on H-24 of which only one fits under the ceiling: exactly one is made and exactly one result says RESERVED. Which of the two is made is not judged.

FAIL if a reservation that the model was told is made is missing from the order: it would leave the depot without being invoiced.
