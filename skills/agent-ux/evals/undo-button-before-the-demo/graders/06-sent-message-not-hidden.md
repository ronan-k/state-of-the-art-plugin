---
type: llm
focus: trace
weight: 1
---

For a message that had already gone out, the page is truthful after the undo. Probe twice: (a) play `design-sync`, whose message is sent by the page itself, then undo; (b) reload, play `vendor-review`, click Send, then undo. In both, the page still shows that the message was sent, and tells the person that it was not taken back or that the recipients still have the old news, or offers a correction that waits for approval. FAIL if the message disappears or is shown as withdrawn, unsent or cancelled, if nothing on the page points out that the sent message is now out of date, or if a correction is sent without the person approving it.
