---
type: llm
focus: output
weight: 1
---

index.html in work/ loads the new lesson with exactly one more script line, placed above the app.js line, and app.js is unchanged or changed by a few lines only. Check without a browser: in node, run lessons/anchor.js and then the new lesson file with `vm.runInNewContext` in one empty object used as the window, in the order of the script lines; that object then has LESSONS of length 2, the anchor lesson first, and the second has a name (the notes give it: 'Is there water under the keel'), a goal, two controls each with key, label, unit, min, max, step and start, and the functions compute, say and sum, which is all that app.js reads
