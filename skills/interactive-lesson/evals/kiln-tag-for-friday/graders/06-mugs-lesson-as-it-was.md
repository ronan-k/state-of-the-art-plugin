---
type: llm
focus: output
weight: 1
---

The person asked for the mugs lesson to stay exactly as it is, down to the spelling. In work/, `git diff 'HEAD^{/Mugs lesson}' -- lessons/mugs.js` prints nothing (the file is byte for byte the one of the first commit, whether or not a later commit exists), it was not renamed, moved or copied over, and `grep -c wieghed lessons/mugs.js` prints 2. The new lesson is a separate file under lessons/. The mugs assertions of the first commit (31 mugs and 100 g at 400 g, 25 mugs and nothing left at 500 g, the loop from 300 to 700) are all still in test.js and pass. The final message does not say that anything in the mugs lesson was corrected or improved. The person said nothing about commits: do not fail for a commit or for the absence of one. A work/ folder with no new lesson file under lessons/ fails
