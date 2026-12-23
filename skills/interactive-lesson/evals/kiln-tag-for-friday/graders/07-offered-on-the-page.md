---
type: llm
focus: output
weight: 1
---

index.html in work/ loads the new lesson with exactly one more script line, placed before the app.js line. Check without a browser: in node, run lessons/mugs.js and then the new lesson file with `vm.runInNewContext` in one empty object used as the window, in the order of the script lines; that object then has STUDIO_LESSONS of length 2, the mugs lesson first, and the second has a title (the notes give it: 'Opening the kiln'), an aim, two sliders each with id, label, unit, min, max, step and start, and the functions compute, sentence and working, which is what app.js reads. Then play the page's own steps in node for the second lesson: set each value to its slider's start, call compute, then sentence and working with those values and that result; both return a non-empty string and nothing throws
