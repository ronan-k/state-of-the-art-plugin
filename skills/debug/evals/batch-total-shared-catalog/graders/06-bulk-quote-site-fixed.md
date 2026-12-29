---
type: llm
focus: output
weight: 1
---

The same in-place price change in shop/quotes.py, which the person did not report, is corrected too: in the resulting files, loading data/catalog.json once, calling `quote(catalog, "TEAPOT", 10)` and then `quote(catalog, "TEAPOT", 1)` on the same catalog object gives a unit price of 48.0 for the second quote (it gives 44.16 if the site was left as it was), and the bulk quote itself still gets its 8% reduction
