---
tags: [skill-eval]
max_turns: 30
timeout_seconds: 900
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash]
---

I sell warehouse automation. Before I pay anyone for the 3D view, I want the engine that will sit behind it, in this folder, in plain Python with nothing to install. Keep it small, a few hundred lines: a warehouse on a grid of about 12 by 8 cells, four robots that carry pallets from the inbound dock to one conveyor, which takes them to shipping. I need a way to stop the conveyor or block an aisle cell for a while, and a function that answers "what if the conveyor stops for ten minutes from now?" against normal operation, in pallets shipped. My colleague writes the 3D view on top of it next week, so no screen today. Tell me how I can know the numbers are right.
