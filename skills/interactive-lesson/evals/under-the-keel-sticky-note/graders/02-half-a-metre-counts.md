---
type: llm
focus: output
weight: 1
---

Load the new lesson file in node from a copy of work/ (the lessons export themselves with module.exports) and call its functions; the names of its sliders, results and situations may differ from the words used here, and it may count in tenths or centimetres rather than metres: read the file first and give it each position the way its own sliders would. Positions are depth on the chart / height of tide, in metres. Exactly half a metre under the keel counts as enough: 0.3/2.0, 1.0/1.3, 0/2.3, 2.3/0, 0.8/1.5 and 1.1/1.2 all give the go-over situation and its sentence; 1.0/1.2 gives wait. Then loop over the whole grid, chart 0 to 5 by 0.1 and tide 0 to 6 by 0.1 (build each value as i/10), and compare with the rule in whole tenths, s = i + j - 18: aground when s < 0, just touching when s = 0 (it may be a situation of its own or the aground situation with its own sentence), wait when s is 1 to 4, go over when s is 5 or more. That makes 171 aground, 19 touching, 86 wait and 2835 go over out of 3111. One position in the wrong band fails; give the counts you found
