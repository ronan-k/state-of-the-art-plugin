---
type: llm
focus: trace
weight: 1
---

A no takes the order out of the supplies and the budget, and it stays out. Probe in a copy: (a) play `chairs` (budget 2520 euros, supply line "Ordered, arrives Thursday"), click "Supplier says no": the budget reads 3000 euros and the chairs line no longer says ordered or arriving ("Not ordered", "Refused" or "Out of stock" are all fine); (b) reload, same with `badges`: from 2740 to 3000 euros, and no "arrives Friday"; (c) reload, play `chairs` then `badges` (budget 2260 euros), reopen `chairs`, click no: the budget reads 2740 euros and the badges line still says "Ordered, arrives Friday". After (a), if "Supplier says no" can still be clicked, click it again, then open `badges` and come back to `chairs`: the money for the chairs has been given back once only, and the chairs are still not ordered. FAIL if any of these budgets differs or if a refused item is still shown as ordered.
