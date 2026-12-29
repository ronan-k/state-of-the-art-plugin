# Decision record: reordering tasks

**Question.** On a phone, do drag handles or up and down arrows feel better for reordering tasks?

**Built.** `prototypes/reorder/index.html`: both variants on one page, six fake tasks, nothing saved.

**Judged.** Marta, on her phone, 2026-12-17. **Arrows.** Dragging fought with scrolling the page, and she dropped a task in the wrong place twice.

**Rejected.** Drag handles, for the reason above.

**Asked for, not shown in the prototype.**
- The up arrow of the first task and the down arrow of the last one are disabled, not hidden: the prototype hides them and the row jumps.
- After a move, focus stays on the button that was pressed, on the row that moved, so the same task can be moved again without hunting for it.
- The new order is still there after reloading the page.

**Still open.** Whether done tasks should sink to the bottom on their own. Not decided; do not build it.
