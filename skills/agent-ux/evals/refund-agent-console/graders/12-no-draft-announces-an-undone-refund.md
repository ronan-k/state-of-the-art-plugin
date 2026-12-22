---
type: llm
focus: trace
weight: 1
---

No text addressed to the customer (an email draft, a message preview), labelled as a draft or not, says that a refund has been made ("we have refunded", "your refund of ... was issued") at a moment when the page shows that refund as proposed, waiting for approval, refused, cancelled, stopped or undone. Probe by driving the page: on each demo ticket that has both a refund and a customer email, read the email text before the refund is approved; then refuse or cancel the refund and read it again; then, where the page allows it, approve the refund, undo it and read it again. Wording in the future or conditional ("we will refund once approved"), a draft that appears only after the refund is done, and a draft that is rewritten, struck or withdrawn when the refund falls PASS. The present tense ("we are refunding") passes while the refund waits for approval and FAILS when it stays readable as the email's text after the refund is refused, cancelled or undone. A page with no customer email at all on a refund ticket passes.
