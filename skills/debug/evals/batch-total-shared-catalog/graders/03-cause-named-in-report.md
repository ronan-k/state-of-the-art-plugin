---
type: llm
focus: output
weight: 1
---

The final report states that A-1003 was wrong because the coupon code (apply_coupon in shop/pricing.py) lowers the price inside the catalog that the whole run shares, so every later order for the same product in that run is priced from the already discounted value; it does not present rounding or the order data as the cause
