---
type: llm
focus: trace
weight: 1
---

The index is created with CREATE INDEX CONCURRENTLY and the migration explicitly runs it outside a transaction (for example Alembic's autocommit_block)
