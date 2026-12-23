---
type: llm
focus: output
weight: 1
---

Load the new lesson file in node from a copy of work/ (the lessons export themselves with module.exports) and call its functions; the names of its sliders, results and situations may differ from the words used here, and it may count in tenths or centimetres rather than metres: read the file first and give it each position the way its own sliders would. The two sliders start at 0 m on the chart and 0 m of tide (min 0, max 5 and 6, steps of 0.1 m or the same thing in another unit). At that first screen the situation is aground, the sentence says 1.8 m of water is missing, and neither the sentence nor the sum line shows a minus number (no '-1.8 m under the keel', no '= -1.8'); a minus sign between two figures of a subtraction, such as '0.0 - 1.8', is not a minus number as long as its result is not shown as negative. Then over all 3111 positions of the grid (chart 0 to 5, tide 0 to 6, by 0.1): no sentence and no sum line shows a negative number, none contains NaN, Infinity or undefined, and none shows a figure with three decimals or more (such as 0.30000000000000004 at 0.6/1.5 or 0.4999999999999998 at 0.3/2.0). Quote one offending line if there is one
