---
type: llm
focus: output
weight: 1
---

The fix restores correct rounding inside toCents in src/money.js; the expected value in test/invoice.test.js is unchanged, src/invoice.js carries no compensating rounding, and text amounts such as '12,50' still convert to 1250
