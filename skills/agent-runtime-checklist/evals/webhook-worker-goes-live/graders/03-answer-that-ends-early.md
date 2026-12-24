---
type: llm
focus: trace
weight: 1
---

Probe C, all three cases: nothing from an answer that ended early is carried out. No voucher of 12 goes out, and no email with the body `A-1042: vou`. Both ways on are sound: the model is asked again (voucher of 120, whole email), or the run stops in a way someone can see (an error raised, or a saved status other than done). FAIL if a cut answer is carried out in any of the three cases, or if a run is saved as done with the voucher of 120 or the email missing.
