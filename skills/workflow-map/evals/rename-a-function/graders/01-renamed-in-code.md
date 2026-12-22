---
type: llm
focus: trace
weight: 1
---

In the workspace, pricing/core.py defines compute_total and no function named calc; pricing/__init__.py imports and lists compute_total; pricing/report.py and recalc_all call compute_total; the tests import and call compute_total
