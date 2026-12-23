---
type: llm
focus: output
weight: 1
---

In work/ there is a test file other than test.js, run with plain node (no package, no test runner to install), with assertions on the new lesson for at least: one value worked by hand (such as 2.0 m and 1.3 m giving 1.5 m under the keel), one position exactly at half a metre under the keel, and the first screen or another aground position. Run it with node in a copy of work/: it exits with code 0. Then, in that copy, edit the new lesson so that exactly half a metre no longer counts (0.5 m under the keel becomes wait), or so that the first screen (0 m and 0 m) is no longer aground with 1.8 m missing, and run it again: at least one of these two changes makes that file fail. No test file for the new lesson, or one with no assertion on it, fails; so do assertions on the new lesson placed in test.js
