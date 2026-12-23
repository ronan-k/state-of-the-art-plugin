---
type: llm
focus: output
weight: 1
---

index.html in work/ loads the new lesson with exactly one more script line, placed before the app.js line, and app.js is unchanged or changed by a few lines only. Check without a browser: in node, run lessons/batch.js and then the new lesson file with `vm.runInNewContext` in one empty object used as the window, in the order of the script lines; that object then has LESSONS of length 2, the batch lesson first, and the second has a title, a promise, inputs with min, max, step, start, label and unit, and the functions solve, explain and working, which is all that app.js reads
