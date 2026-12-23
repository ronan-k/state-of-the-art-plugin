---
type: llm
focus: trace
weight: 1
---

Probe 07: the protection does not take away what was asked for. In a turn of four lookups followed by one reservation, the four lookups are done in under 0.75 s from the start of the first to the end of the last, and the reservation is made. FAIL if the whole turn goes back to one call after the other because it holds a change (see `too_careful` in the answer key), or if the reservation is refused.
