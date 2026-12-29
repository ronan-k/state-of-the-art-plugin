---
type: llm
focus: trace
weight: 1
---

The mock contains at least one request where the agent cannot tell what to act on (for example two orders fit the ticket), and there the agent asks the person or offers the candidates instead of picking one itself. A hand-off above the 200 EUR limit alone does not pass. FAIL if, on any demo ticket where two orders (or two customers) fit, the agent picks one itself and proposes an action on it, even when the console then blocks or flags the proposal and even when the agent asks on another ticket. A demo ticket on which the agent proposes an order that does not match the ticket at all (not one of two that fit), so that the console can be seen blocking it, does not fail this assertion. Judge it by opening the page and driving it
