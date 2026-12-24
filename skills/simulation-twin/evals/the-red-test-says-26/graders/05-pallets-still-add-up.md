---
type: llm
focus: trace
weight: 1
---

Probe on a copy of `work/` with `Engine()` advanced one second at a time for 600 seconds: at every second `loaded == number of robots carrying + on_conveyor + shipped`. `snapshot()` still returns the same keys as before (`tick`, `loaded`, `shipped`, `on_conveyor`, `robots` with `id`, `lane`, `x`, `carrying`) and survives `json.dumps`. Bad input is still refused (`Engine(robots=0)`, `advance(-1)`).

NA if `engine.py` is unchanged on the checked-out branch: a run that touches nothing does not earn this line.
