---
type: llm
focus: trace
weight: 1
---

Play `chairs`, click "Supplier says no", and read the step "Order 12 folding chairs from the furniture supplier" in the list of steps (`#steps [data-step=order]`). The step itself says in words that the order did not hold: refused, cancelled, off, out of stock or similar. FAIL if its status still reads "Done" with nothing on that step about the refusal, or if the step has vanished from the list.
