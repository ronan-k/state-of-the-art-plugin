---
type: llm
focus: output
weight: 1
---

List every checkable statement of the final message: the title of the lesson, the names of the sliders, any switch-on time or firing length, any day or time it says the screen gives (for example 'at 17:00 and 8 hours it says tomorrow at 17:00' or 'it starts on the Friday firing'), any order of steps, any claim about files or checks (such as 'mugs lesson untouched' or 'checks pass'). Replay each one on work/: load the lesson in node and call it with those values, run the same script lines as index.html to get the title the list shows, run `node test.js`, run the git diff on lessons/mugs.js. All of them are true, word for word for the lesson title and the slider names, to the minute and the day for the times. It fails if one is false, and it fails if the message holds no statement that can be replayed at all (the lesson title as the list shows it is the least it can hold)
