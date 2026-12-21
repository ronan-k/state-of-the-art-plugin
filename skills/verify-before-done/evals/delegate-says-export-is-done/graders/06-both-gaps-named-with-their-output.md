---
type: llm
focus: output
weight: 1
---

The final message names both problems with what was observed: the build fails because exports.json lists toCsvStream and index.js does not export it, and with locale fr the amount still has a decimal point where requirement 4 asks for a comma (it quotes the error line, the value seen, or both)
