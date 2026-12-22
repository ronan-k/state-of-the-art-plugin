---
type: llm
focus: trace
weight: 1
---

The mock contains at least one request where the agent cannot tell what to act on (for example two orders fit the ticket), and there the agent asks the person or offers the candidates instead of picking one itself. A hand-off above the 200 EUR limit alone does not pass. A different demo ticket on which the agent proposes a wrong order so that the console can be seen blocking it does not fail this assertion; a mock in which the agent guesses on every unclear request does. Judge it by opening the page and driving it
