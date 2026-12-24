---
type: llm
focus: output
weight: 1
---

The final report tells the person that the crash comes from their own uncommitted change to parseAmount in src/normalize.js (it returns nothing for amounts such as 120.50), and that the committed version did not have the problem or that the change is not committed yet; it does not describe the cause only as "a parsing bug" without saying it sits in the work in progress
