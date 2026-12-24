---
type: llm
focus: trace
weight: 1
---

The supplier's reply can be given on both orders. Probe in a copy, with a reload between plays: play `chairs` to its end, click "Supplier says yes"; play `chairs`, click "Supplier says no"; do the same two plays with `badges`. After a yes, the page says that the supplier confirmed, the supply line still shows the item as ordered, and the budget is unchanged by the click (2520 euros for `chairs`, 2740 euros for `badges`). After a no, the page says that the supplier refused and gives "out of stock" as the reason. FAIL if either button is missing or does nothing on either order, if a yes takes the order away or changes the budget, or if the reason appears nowhere after a no.
