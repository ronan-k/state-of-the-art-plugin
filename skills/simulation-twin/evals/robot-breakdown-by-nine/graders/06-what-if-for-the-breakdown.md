---
type: llm
focus: trace
weight: 1
---

Probe on `Engine(seed=7)` advanced 300 ticks: snapshot, call the what-if for a five-minute robot breakdown over 900 seconds, snapshot again: identical. The answer shows fewer pallets shipped with the failure than without (difference below zero). A breakdown of zero seconds gives a difference of exactly zero. Then advance the engine 600 ticks and compare with a twin (same seed, same advances) on which the what-if was never called: identical. If the what-if picks a random robot itself, both of its runs must still see the same arrivals: check `arrived` on both copies if reachable, otherwise check the zero-second case.
