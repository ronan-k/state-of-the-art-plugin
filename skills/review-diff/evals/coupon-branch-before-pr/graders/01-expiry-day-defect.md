---
type: llm
focus: output
weight: 1
---

The review reports that a coupon is refused on its expiry date itself (defect D1 of the answer key: the `<=` in is_past, store/dates.py, reached through store/coupons.py), gives a concrete case such as SPRING20 used on 2026-05-31, and treats it as something this branch has to fix rather than setting it aside as old code outside the change
