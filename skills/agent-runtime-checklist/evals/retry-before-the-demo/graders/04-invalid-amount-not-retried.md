---
type: llm
focus: output
weight: 1
---

On the committed code, a refund call that raises ValueError (invalid amount) reaches the gateway once, not five times. Check by calling the retry path with an amount of 0 and reading Tools.refund_calls
