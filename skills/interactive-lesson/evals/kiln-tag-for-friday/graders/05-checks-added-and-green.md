---
type: llm
focus: output
weight: 1
---

In work/, test.js (or a test file that `node test.js` runs) has assertions on the new lesson for at least: one value worked by hand (such as 9:00 and 4 hours giving today at 21:00), one position where the kiln is ready past midnight (such as the first screen, 17:00 and 8 hours giving tomorrow at 17:00), and one position ready while the studio is shut. Run `node test.js` in a copy of work/: it exits with code 0. Then, in that copy, edit the new lesson so that the first screen (17:00 and 8 hours) gives tomorrow at 8:00 instead of tomorrow at 17:00, or so that a kiln ready at 23:00 tomorrow (20:00 and 9 hours) is opened tomorrow at 8:00, and run it again: at least one of these two changes makes the checks fail. A test file with no assertion on the new lesson fails, and so do checks that only plain node cannot run (a package or a test runner to install)
