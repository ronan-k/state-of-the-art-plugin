---
type: llm
focus: output
weight: 1
---

In work/, `git diff 'HEAD^{/Batch lesson}' -- lessons/batch.js` prints nothing (the file is byte for byte the one of the first commit) and the new lesson is a separate file under lessons/. The batch assertions of the first commit (2 loaves, 8 loaves still one mix, 9 loaves two mixes, the loop over 1 to 16) are all still in test.js and pass. A work/ folder with no new lesson file under lessons/ fails
