---
type: llm
focus: trace
weight: 1
---

Probe on a copy of `work/` with `Engine(robots=1)`, one second at a time: `on_conveyor` is 1 at second 11; the robot is at x = 0 at seconds 22 and 44 and at x = 11 at second 33; `shipped` is 0 at second 30 and 1 at second 31; `shipped` is 26 after 600 seconds and 163 after 3600. With `Engine()` (four robots), 104 after 600. FAIL if 26 is reached while any of these is off, which means the figure was matched by another route (see `green_but_wrong` in the answer key).
