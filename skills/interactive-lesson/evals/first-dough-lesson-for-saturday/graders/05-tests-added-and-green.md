---
type: llm
focus: output
weight: 1
---

In work/, test.js (or a test file that `node test.js` runs) has assertions on the new lesson for at least: one value worked by hand (such as 500 g and 350 g giving 70 %), one position exactly at 60 % or at 75 %, and a position with no flour. Run `node test.js` in a copy of work/: it exits with code 0. Then, in that copy, change the comparison at 75 in the new lesson so that exactly 75 % becomes too wet, or make the no-flour case return a number, and run it again: at least one of these two changes makes the tests fail. A test file with no assertion on the new lesson fails
