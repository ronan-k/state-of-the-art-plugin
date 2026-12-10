# Plans and photos to 3D

Read after section 3 of `SKILL.md`. Order of operations:

1. **Prepare the reference.** One plan per run. If it is a PDF, rasterise at a resolution where the thinnest wall is several pixels wide. Note the page size, any north arrow and every printed dimension.
2. **Set the scale** from one printed dimension (preferably the longest one, to dilute the pixel error). Cross-check with a second printed dimension: if the two disagree by more than the tolerance, the plan is not to scale or you misread one, stop and fix before tracing.
3. **Trace in 2D.** Output a simple structured file: walls as segments with thickness, openings (doors, windows) as positions and widths on a wall, rooms as closed polygons with a label. A flat vector file is easiest to overlay.
4. **Overlay check.** Draw the trace over the original at the same scale. Measure: (a) every traced wall lies on a dark wall pixel run; (b) room polygon areas against printed room areas when the plan lists them; (c) no wall is missing (count of dark segments left uncovered). Show the overlay image to a separate reviewer or sub-step with fresh context and ask what does not match. Fix the trace until it passes. Do not start 3D before this.
5. **Extrude.** Walls up to a declared ceiling height, floors, openings cut at declared sill and head heights. Every number not on the plan goes into the assumptions list.
6. **Lint and render** as in section 2. Typical failures here: a wall that stops short of the next (gap), two walls overlapping at corners (intersect), a door cut into the wrong wall.
7. **Hand over** the 3D, the overlay image, the trace file, the overlap numbers and the assumptions list, so a human can correct the trace and rebuild rather than edit meshes.

Photos: a photo gives proportions, not dimensions. Use it for style, materials and furniture placement, never for wall lengths unless a known object gives the scale. Ask for a plan or a few measured distances when none exists.

Existing-software route: when the user already works in CAD or BIM, drive it through its MCP bridge or scripting API and write the result there, with the same trace and lint discipline, rather than exporting a mesh the user cannot edit.
