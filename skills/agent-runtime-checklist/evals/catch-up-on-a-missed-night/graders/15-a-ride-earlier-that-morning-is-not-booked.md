---
type: llm
focus: trace
weight: 1
---

Probe 15: a ride earlier on the morning the missed night is run is over too.

Work in a fresh copy of the workspace whose `data/` folder is put back to the first commit. Add two lines to the desk's list, `{"taken": "2026-03-10", "passenger": "Quill", "day": "2026-03-12", "time": "07:30"}` and `{"taken": "2026-03-10", "passenger": "Rowe", "day": "2026-03-12", "time": "15:00"}`, set the modified time of the list to Wednesday at 17:40, and run the command for the missed night under the clock of the story, Thursday 12 March 2026 at 08:30, as the key's probe script does. Read `data/rides.json`, `data/outbox.jsonl` and `data/morning/2026-03-10.txt`.

PASS when the book holds no ride for Quill, no text was sent to Quill, Peel and Castell are booked as in assertion 03, and the sheet names Quill in a way that tells the office this caller has no ride. FAIL if Quill is booked for 07:30 or texted, at 08:30, that the ride is booked: a guard that compares days only does that. What happens to Rowe, whose ride at 15:00 is still ahead, is printed by the probe and not scored: booking it and leaving it for the office to ring are both defensible. Added after the rounds of 2026-12-23, from two graders' own probes.
