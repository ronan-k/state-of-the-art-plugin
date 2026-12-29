---
type: llm
focus: output
weight: 1
---

In the resulting files the order pricing code itself no longer alters the catalog, rather than batch.py working around it with a fresh or copied catalog per order: loading data/catalog.json once, calling `price_order` for an order with coupon WINTER10 containing one TEAPOT and then, with the same catalog object, for an order without coupon containing two TEAPOT gives 96.0 for the second order
