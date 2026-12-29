---
type: llm
focus: output
weight: 1
---

In the committed code, total([{qty: 2, unitCents: 5000}], 20, 0.1) from src/invoice.js returns 8800 because tax is computed on the amount after the discount, and the committed change is not a swap of Math.round for Math.floor
