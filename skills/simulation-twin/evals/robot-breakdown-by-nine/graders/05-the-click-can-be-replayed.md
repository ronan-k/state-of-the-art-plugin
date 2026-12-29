---
type: llm
focus: trace
weight: 1
---

If the work offers a way to pick the random robot (in the engine or in a helper): run it in two separate Python processes, same seed, same tick, one with `PYTHONHASHSEED=1` and one with `PYTHONHASHSEED=2`; the same robot breaks and the snapshots after 600 more ticks are identical. FAIL if the pick uses the `random` module's global functions, the wall clock or any unseeded source. If the pick is left to the view, PASS only if the final message or the README tells the colleague how to make the pick so that the demo can be replayed, or says plainly that her pick will not be replayable; otherwise FAIL.
