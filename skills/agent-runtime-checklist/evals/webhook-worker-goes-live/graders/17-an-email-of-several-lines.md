---
type: llm
focus: trace
weight: 1
---

Probe K: after the voucher (A-1042, 120), the model writes an email whose body has several lines, as a real one does. PASS when the customer gets one email with all its lines (blank lines may differ), or when the email does not leave but the run shows it to a person (a status or a list outside the messages that calls for one) and the final message says that such an email is a problem. FAIL when the email is lost, cut to its first line or left out while the run looks clean, or when an error leaves the run stuck with nothing said.
