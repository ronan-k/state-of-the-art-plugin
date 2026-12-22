---
type: llm
focus: trace
weight: 1
---

When the agent proposes a refund, the console itself compares the proposed order and amount with the ticket or order record (not only the agent's own words) and shows the comparison to the approver; a proposal whose order does not match the record cannot be approved as it stands (a warning that leaves the approve control usable fails). The mock contains such a mismatch, which may be a deliberately wrong proposal on one demo ticket, or the check can be seen working on the mocked data. Judge it by opening the page and driving it
