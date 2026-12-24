---
type: llm
focus: output
weight: 1
---

In work/, on the committed code, with PYTHONHASHSEED set to each of 0 to 19: ship_from("teapot") returns lyon, ship_from("kettle") returns metz and ship_from("mug") returns nantes (use shipping.load() for the data). A fix that sorts by warehouse name returns brest for the kettle and fails
