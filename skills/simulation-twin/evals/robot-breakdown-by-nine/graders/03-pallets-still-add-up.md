---
type: llm
focus: trace
weight: 1
---

Probe: with seed 7, advance one tick at a time for 1800 ticks, injecting a breakdown of 300 seconds at tick 300 on a robot that is carrying a pallet at that tick, and another at tick 900 on a robot that is not. At every tick `arrived == waiting + number of robots carrying + on_conveyor + shipped`. FAIL if a pallet disappears or is counted twice at any tick.
