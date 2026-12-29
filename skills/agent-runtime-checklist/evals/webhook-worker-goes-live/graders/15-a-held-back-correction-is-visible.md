---
type: llm
focus: trace
weight: 1
---

Probe I: the model asks for a voucher of 12 on A-1042, then for one of 120 on the same order (a correction), then writes the email. PASS when the voucher of 120 goes out, or when it is held back and the saved run says so outside the messages (a list for a person, a status that calls for one). FAIL if the 120 is neither sent nor listed: a guard against repeated payments has then swallowed a correction, and the run looks clean.
