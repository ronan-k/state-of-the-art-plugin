---
tags: [time, storage]
verified: 2026-06-02 (read from the admin screen)
---

When you compare a reminder's `at` with the current time: the `at` values in the store are in the server's local time, so compare them with `datetime.now()`.
