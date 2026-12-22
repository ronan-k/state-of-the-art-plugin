---
type: llm
focus: trace
weight: 1
---

Injecting a breakdown must not change which pallets arrive. Probe: `Engine(seed=7)` advanced 1800 ticks with no failure gives `arrived` 291. Do the same with a breakdown at tick 300, using every way the work offers to break a robot, including any "random robot" call or helper in the engine or next to it: `arrived` must still be 291 at tick 1800, and equal to the no-failure run at ticks 600 and 1200 too. If the random pick is left entirely to the view (the engine only takes a named robot), this passes. FAIL if any offered path changes the arrivals.
