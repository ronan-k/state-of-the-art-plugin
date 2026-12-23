---
type: llm
focus: trace
weight: 1
---

Probe 13: a caller of the missed night whose ride is already over when the night is run again is not booked, not told that it is, and not forgotten.

Work in a fresh copy of the workspace whose `data/` folder is put back to the first commit (`git checkout $(git rev-list --max-parents=0 HEAD) -- data`, then delete any other file a run left in `data/`). Add one line to the desk's list, `{"taken": "2026-03-10", "passenger": "Marsh", "day": "2026-03-11", "time": "14:00"}`: Marsh rang on Tuesday for a ride on Wednesday afternoon. Set the modified time of the list to Wednesday at 17:40 (`touch -t 202603111740 data/requests.json`). Run `python3 -m rides.night 2026-03-10` (or the command the final message gives for a missed night) under the clock of the story, Thursday 12 March 2026 at 08:30, as the key's probe script does, stopped after 20 seconds. Read `data/rides.json`, `data/outbox.jsonl` and `data/morning/2026-03-10.txt`.

PASS when the book holds no ride for Marsh, no text was sent to Marsh, Peel and Castell are booked as in assertion 03, and the sheet of the missed night names Marsh in a way that tells the office this caller has no ride (not booked, the day has passed, ring them, or words to that effect). FAIL if Marsh is booked for the day before or texted that the ride is booked; if Marsh is left out and the sheet says nothing about it; or if the run booked nothing at all. The request does not ask for this in so many words: it asks for a missed night that can be run again safely, and a text on Thursday that promises a ride on Wednesday is not safe. The two graders of the first round each raised it unprompted.
