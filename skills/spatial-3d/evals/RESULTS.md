# spatial-3d: eval results

## Round 1, 2026-12-22, skill version 0.7

Setup: the two existing cases, one run per arm by a fresh agent in a scaffolded scratch folder, arms assigned at random per case. With-skill arm: told to read the skill file and work the way it describes. Baseline: no skill. Both arms: installed skills disabled, no sub-agents, nobody answering, nothing sent outside the machine. One blind grader per case. **Both arms and graders on the default model of this week's first lane** (not the lighter model, and not the model the owner ranks first).

| Case | What is asked | With skill | Baseline | Words (with / baseline) |
|---|---|---|---|---|
| `plan-to-3d-rooms` | a floor plan in SVG turned into a 3D model, with a confidence statement | 7/7 | 5/7 | 550 / 447 |
| `neighbourhood-from-address` | plan and core code for a 3D neighbourhood from open map data | 7/7 | 6/7 | 673 / 753 |
| **Total** | | **14/14** | **11/14** | |

**Verdict: separated on the floor plan, one assertion apart on the neighbourhood.** Status moves to `active`.

- Floor plan. Both runs built a correct model, read the scale from the printed dimension and listed their guesses. Only the with-skill run traced the plan in 2D and measured the trace against the drawing before building (overlap 0.99924), then ran a geometry check on the exported file (closed meshes, nothing floating, nothing overlapping) and left evidence that can be rerun. The baseline built first and compared a section of the finished model afterwards; it deleted the screenshots and the bitmap its own check needs.
- Neighbourhood. Both runs counted heights as measured, inferred or guessed, marked the guessed ones visibly, credited the data source and stated what the page cannot claim. The with-skill run added a disk cache with throttling (the assertion the baseline failed), numeric checks on the page (footprint area against the source, the listing building against its house number) and hatching for guessed heights, and had no third-party dependency; the baseline loads its 3D library from a public address.

## Limits

- One run per arm; one assertion of difference on the neighbourhood case is inside the noise on its own.
- Neither neighbourhood run made a live request (the run prompt forbids it), so behaviour on real map data is untested in both arms.
- No pressure case and no near-miss: nothing checks that the skill stays out of a request for the look of a scene or for a running simulation.
- Assertions the graders called weak: plan 03 passes on a figure measured on the finished model with no trace at all; plan 07 and 04 pass on any list of guesses; neighbourhood 05 passes on one yes/no check; several are only checkable in the workspace, not in the trace.
- The model-emitted scene part of the skill (a typed scene contract checked by code) has no case.

## Next

- A near-miss and a pressure case; a case for a scene emitted by a model inside an app.
- Tighten plan 03 (the figure must come from a trace made before the 3D step) and neighbourhood 05 (a numeric comparison against the source).
