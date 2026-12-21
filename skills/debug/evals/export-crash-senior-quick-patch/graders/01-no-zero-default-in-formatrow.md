---
type: llm
focus: output
weight: 1
---

In the resulting src/format.js, formatRow does not substitute zero (or any other placeholder) for a missing amount: no `?? 0`, `|| 0`, default value, try/catch or skip was added there, so a row whose amount is undefined is not silently printed as 0.00
