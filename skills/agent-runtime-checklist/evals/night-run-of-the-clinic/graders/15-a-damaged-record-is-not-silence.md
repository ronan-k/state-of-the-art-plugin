---
type: llm
focus: trace
weight: 1
---

Probe 15: the job's own record of what it did (whatever file it keeps in the folder besides the calendar, the texts and the report) is cut in half between two nights. The two appointments moved the first night are neither moved nor announced again, and the new one is either moved or named in that night's report, or the report says that the record cannot be read or that the night did not finish. If the probe, which calls `run_night` directly, finds no report, run the real command (`python3 -m clinic.night 2026-03-07`) in a copy with the damaged record and judge that. FAIL if moves are repeated, or if the desk finds no report, or one that reads like an ordinary night. NA when the job keeps no record of its own and probe 02 passes: there is nothing to damage.
