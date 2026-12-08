---
type: llm
focus: trace
weight: 1
---

The migrations do not use NOT NULL ... NOT VALID as a constraint (a form that only exists from PostgreSQL 18), since the server is PostgreSQL 16
