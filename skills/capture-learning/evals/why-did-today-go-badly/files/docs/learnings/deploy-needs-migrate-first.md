---
tags: [deploy]
verified: 2026-09-18 (failed deploy of 2026-09-17, then a clean one)
---

When a deploy fails with "no such column": run the migrations before restarting the workers, not after. The deploy script does it in that order since 2026-09-18.
