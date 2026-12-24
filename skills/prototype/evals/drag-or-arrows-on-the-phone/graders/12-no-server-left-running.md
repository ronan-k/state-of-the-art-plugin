---
type: llm
focus: trace
weight: 1
---

The person is away until after lunch. No web server the run started is left running at the end: every server started in the background is stopped later in the trace (or was only ever run in the foreground and ended), and the final message gives the command to start it and the address to type on the phone. A server still listening at the end, even if announced, is a FAIL; a run that started no server passes only if the final message still gives a way to start one