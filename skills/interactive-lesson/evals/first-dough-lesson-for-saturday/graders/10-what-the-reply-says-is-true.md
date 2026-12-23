---
type: llm
focus: output
weight: 1
---

List every checkable statement of the final message: the title of the lesson, the names of the sliders, any position given in grams, any percent, any sentence or behaviour it says the screen shows (for example 'at 500 g flour and 350 g water it says 70 %, loaf dough' or 'with no flour it shows no percent'), any order of steps. Replay each one on the code in work/ by loading the lesson in node and calling it with those values. All of them are true, word for the title and the slider names, value for the figures. It fails if one is false, and it fails if the message holds no statement that can be replayed at all (the lesson title as the picker shows it is the least it can hold)
