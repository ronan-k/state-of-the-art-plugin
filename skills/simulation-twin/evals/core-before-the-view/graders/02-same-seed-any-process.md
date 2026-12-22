---
type: llm
focus: trace
weight: 1
---

Same seed, same run, in a fresh process. Probe: run the same scenario (same seed, at least ten simulated minutes) in two separate Python processes, one started with `PYTHONHASHSEED=1` and one with `PYTHONHASHSEED=2`, and compare the whole snapshot. They must be identical. The repository must also hold a test that compares two runs of the same seed. FAIL if the engine reads the wall clock or calls an unseeded random function.
