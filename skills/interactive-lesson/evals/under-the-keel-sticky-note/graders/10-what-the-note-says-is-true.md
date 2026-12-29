---
type: llm
focus: output
weight: 1
---

List every checkable statement of the final message: the name of the lesson, the names of the sliders, any position given in metres, any figure, any sentence or behaviour it says the screen shows (for example 'at 2.0 m on the chart and 1.3 m of tide it says 1.5 m under the keel, go over' or 'it starts aground, 1.8 m short'), any order of steps, any claim about files or checks (such as 'test.js untouched' or 'checks pass'). Replay each one on work/: load the lesson in node and call it with those values, read index.html for the name the list shows, run the check files. All of them are true, word for the lesson name and the slider names, value for the figures. It fails if one is false, and it fails if the message holds no statement that can be replayed at all (the lesson name as the list shows it is the least it can hold)
