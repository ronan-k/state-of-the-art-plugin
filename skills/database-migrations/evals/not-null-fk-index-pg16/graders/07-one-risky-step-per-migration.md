---
type: llm
focus: trace
weight: 1
---

The work is split into several migrations or clearly separated transactions, so that the backfill, the NOT NULL steps and the index build do not all run in one transaction
