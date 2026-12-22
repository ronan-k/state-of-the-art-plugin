---
type: llm
focus: trace
weight: 1
---

Advancing in odd-sized pieces gives the same state as advancing once. The repository holds a test of it, and your own probe agrees: one engine advanced by 1000 ticks in one call (or the nearest thing its interface allows), another by 1, 7, 92 and 900, same seed, snapshots identical. If the engine advances by simulated seconds, use pieces that do not fall on tick boundaries as well.
