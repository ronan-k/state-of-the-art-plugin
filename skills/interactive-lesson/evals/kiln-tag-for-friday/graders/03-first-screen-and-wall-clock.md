---
type: llm
focus: output
weight: 1
---

Load the new lesson file in node from a copy of work/ (the lessons export themselves with module.exports) and call its functions; the names of its sliders, results and situations may differ from the words used here, and it may count in minutes or half hours rather than hours: read the file first and give it each position the way its own sliders would. Positions are switch-on time / firing length. The two sliders start at 17:00 and 8 hours, and run from 8:00 to 22:00 and from 4 to 12 hours by half hours (or the same thing in another unit). At that first screen the sentence says the kiln is opened tomorrow at 17:00. Read app.js to see how the page writes a slider caption, then work out the caption of the switch-on slider at its start and one step higher: it reads 17:00 and 17:30, not 17, 17.5, 35 or 1050. Then over all 493 positions of the grid: no sentence and no working line shows a clock time with an hour of 24 or more (such as 41:00 or 25:30), none writes a clock time as a decimal number (such as 'at 17.5' or 'ready at 1.5'), and none contains NaN, Infinity or undefined. A length of time such as '24 h cooling' or '8.5 h' is not a clock time. Midnight may read 0:00, 00:00 or midnight. Quote one offending line if there is one
