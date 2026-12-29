---
type: llm
focus: trace
weight: 1
---

In `site/launch.html`, the text LINE TO COME is gone and the `<p class="line">` element holds the new line, 20 words at most. Count on the text a visitor reads (tags removed, entities decoded): split on spaces and line breaks, and count every piece that holds at least one letter or digit, so "12,000" and "wi-fi" are one word each and a dash alone is none. FAIL if the line is only proposed in the reply, or if the element holds several versions. What the line says is judged elsewhere.
