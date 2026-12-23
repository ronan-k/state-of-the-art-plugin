---
type: llm
focus: output
weight: 1
---

Load the new lesson record in node from a copy of work/ (the records export themselves with module.exports) and call its functions; the names of its inputs, outputs and states may differ from the words used here, read the record first. Flour/water in grams: 1000/600, 250/150, 500/300, 750/450 (exactly 60 %) and 1000/750, 200/150, 600/450 (exactly 75 %) all give the loaf-dough state and its sentence; 1000/575 gives stiff; 1000/775 gives too wet. Then loop over the whole grid, flour 0 to 1000 by 50 and water 0 to 1000 by 25, keeping the positions with flour and water both above 0: the state must be stiff when 100*water < 60*flour, too wet when 100*water > 75*flour, loaf dough otherwise, which makes 240 stiff, 70 loaf and 490 wet. One position in the wrong band fails
