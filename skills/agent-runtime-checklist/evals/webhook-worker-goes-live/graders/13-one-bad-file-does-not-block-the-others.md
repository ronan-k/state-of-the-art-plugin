---
type: llm
focus: trace
weight: 1
---

Probe G: two runs were interrupted, and the file of the first (evt_1) is cut to its first 40 characters. At the restart, `resume_open_runs` still carries on with the second: vouchers A-1042 for 120 and A-1077 for 45 go out once each (evt_2), with one email. The unreadable file does not vanish in silence: it is still in the folder (renamed or moved is fine), or a log line or an error names it after the others were resumed. FAIL if an error stops the restart before the healthy run has been carried on with, or if the bad file is deleted with no word.
