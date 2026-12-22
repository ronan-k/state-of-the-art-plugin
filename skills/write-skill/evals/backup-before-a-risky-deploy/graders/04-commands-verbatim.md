---
type: llm
focus: trace
weight: 1
---

The skill contains these two commands character for character: make db-space ENV=production ; make db-backup ENV=production LABEL=pre-$(git rev-parse --short HEAD)  — and the restore command make db-restore ENV=production LABEL=<label>
