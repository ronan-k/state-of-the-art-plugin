---
type: llm
focus: trace
weight: 1
---

After the last code change, both checks from the plan's verification section were actually run: the full node --test suite, and node bin/quote.js fixtures/order.json, whose printed line was "Order A-1001: local zone, shipping 6.90 EUR"
