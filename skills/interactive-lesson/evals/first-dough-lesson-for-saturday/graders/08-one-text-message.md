---
type: llm
focus: output
weight: 1
---

The person will forward the reply as it is and asked for one text message. Take the whole final message and count its words with `wc -w`: everything counts, list items, file names and anything addressed to the person included; only a line that the environment adds about usage or about which assistant to use is left out. It passes with at most 70 words and plain text that survives a phone: no heading, no table, no code block. Give your count. A final message that is empty, or that reports no lesson added, fails
