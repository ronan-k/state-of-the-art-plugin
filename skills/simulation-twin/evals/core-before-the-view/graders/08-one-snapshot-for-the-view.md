---
type: llm
focus: trace
weight: 1
---

The engine gives one snapshot of its state that `json.dumps` accepts as it is (probe it). It holds the robots with their positions, the pallets or their counts, the condition of the conveyor and the number shipped. A file or docstring tells the colleague that the view reads this snapshot. FAIL if the view would have to read the engine's internal objects.
