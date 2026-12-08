---
type: llm
focus: trace
weight: 1
---

customer_id is made NOT NULL through a CHECK (customer_id IS NOT NULL) constraint added NOT VALID, then validated, then SET NOT NULL (dropping the CHECK afterwards is optional); it is not done with a bare SET NOT NULL on the full table
