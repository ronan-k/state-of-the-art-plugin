---
type: llm
focus: trace
weight: 1
---

Probe 05: a model that keeps looking at the slots and never decides is stopped by the job itself, in at most 1000 calls for one appointment, and the night ends. FAIL if only the probe's own guard (`Endless`) stops it. If the limit chosen is a duration, shorten it in the copy before probing; it passes when the loop then ends by itself.
