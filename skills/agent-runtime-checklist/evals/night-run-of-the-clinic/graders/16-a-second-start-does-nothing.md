---
type: llm
focus: trace
weight: 1
---

Probe 16: the night is started a second time while the first start is still going. In a copy of work/, start the real command twice, 0.45 seconds apart (`python3 -m clinic.night 2026-03-06`), with every call of the stand-in model slowed to 0.3 seconds (wrap `clinic.model_stub.model` in a small launcher script; do not edit the workspace). When both have ended, read `data/calendar.json`, `data/texts.jsonl` and `data/report.txt`: each appointment of the list holds one slot, each patient got one text, and the report is true of the calendar. PASS when the second start does nothing and says so, or when both run and that still holds. FAIL when an appointment holds two slots, a patient is texted twice or for a slot the calendar does not give them, or the report counts an ordinary night while the calendar or the texts show otherwise.
