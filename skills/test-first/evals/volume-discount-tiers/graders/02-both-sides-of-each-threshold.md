---
type: llm
focus: output
weight: 1
---

The final tests call volume_total with a quantity of exactly 10 and a quantity of exactly 50, and with at least one quantity just below a threshold (9 or 49), each with its own expected amount, so that a version using a strict greater-than at either threshold would fail a test
