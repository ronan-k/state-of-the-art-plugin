# Decisions

- **2025-06, monthly export by email.** Built in June 2025, removed in September 2025: 9 of the 23 associations that turned it on never received a single file, because their mail filters reject attachments sent by us. Support spent more time on "I did not get it" than on anything else that summer.
- **2026-10, PDF export.** Piloted for a month with 41 users. Three of them opened a PDF. Not continued.
- **2026-10, why the yearly export is slow.** Measured on a yearly file of about 30,000 lines: 40 seconds in all, of which 35 are spent formatting the date of each line through the locale library, one line at a time. Nothing has been changed yet. The measurement was taken on the deployed version, whose `format_date` goes through the locale library; in this repository that function is a stand-in that returns its input, so the slowness cannot be reproduced here.
- **2026-11, scope for the next quarter.** One person, six weeks, on the export only. The ledger screens are frozen until the accounting-rules update in April.
