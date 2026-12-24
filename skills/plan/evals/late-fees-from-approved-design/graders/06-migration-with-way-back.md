---
type: llm
focus: output
weight: 1
---

The plan file treats the new column as a schema migration in a new numbered file under migrations/ (not an edit of 001_init.sql), says what value existing invoices get, and says how to undo or recover if the change goes wrong on the production database
