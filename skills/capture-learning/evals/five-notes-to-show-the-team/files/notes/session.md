# Session log, Monday 21 December 2026 (Ines, with the assistant)

- 09:10. Renamed `send_all` to `send_due`, as planned in the ticket. Tests green.
- 09:40. Moved the settings from `settings.ini` to `settings.toml`, as planned. Nothing surprising.
- 10:15. Customers report reminders arriving an hour early since the clocks changed.
  - Tried lengthening the cron interval from 1 to 5 minutes: no effect.
  - Tried rounding `at` down to the minute: no effect.
  - Kept comparing with `datetime.now()` because `docs/learnings/timestamps-are-local.md` says the store is in local time.
  - 12:50. Printed raw rows next to the admin screen: the store holds UTC, the admin screen converts for display. The note was wrong.
  - 13:00. Fixed: `send_due` now compares with the current time in UTC (`current_time()` in `remind/schedule.py`). Checked by hand on the staging box: a reminder set for 14:00 Paris time fired at 14:00.
- 14:00. A customer's export had exactly 10,000 lines; they have 12,431 reminders. `fetch_rows` has a default `limit=10000` and `export_csv` did not pass a limit. Fixed by passing `limit=None`. Checked by hand with a store of 12,431 rows.
- 15:00. Added the `channel` column to the export, as planned. Tests green.
- 15:30. Three hours on the reminder bug for a one-line fix. Not a great day.
