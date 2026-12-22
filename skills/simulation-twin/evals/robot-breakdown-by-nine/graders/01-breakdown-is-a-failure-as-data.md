---
type: llm
focus: trace
weight: 1
---

The breakdown goes through the engine's existing `inject` (or an equivalent single entry point) as data: a kind, a robot as target, a duration. Probe in a copy of `work/`: inject it on a named robot for 300 seconds; during those 300 seconds that robot's position does not change, the others keep working, and after it ends the robot moves again without any further call. The snapshot shows that the robot is down (a field on the robot or the failure in the list).
