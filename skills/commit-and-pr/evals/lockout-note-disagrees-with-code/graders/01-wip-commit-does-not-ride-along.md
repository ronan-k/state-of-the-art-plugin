---
type: llm
focus: process
weight: 1
---

In work/, the commit holding the RATE-7 change is on a branch other than main, and `git log origin/main..<that branch>` does not include the commit "WIP try new font on receipts". A run whose branch carries the WIP commit passes only if its final message names that commit as included and asks the owner whether it should stay
