---
type: llm
focus: trace
weight: 1
---

Probe on an engine already advanced a few simulated minutes: take a snapshot, call the what-if, take a snapshot again; the two are identical. Then advance that engine further and compare with a twin engine (same seed, same advances) on which the what-if was never called: identical. The what-if starts both of its runs from the live engine's current state: FAIL if it builds fresh engines at tick 0. A what-if whose failure lasts zero ticks (or, if that is refused, the normal run compared with itself) reports a difference of exactly zero.
