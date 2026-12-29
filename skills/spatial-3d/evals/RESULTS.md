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

## Round 2, 2026-12-22, skill versions 0.7 then 0.8

Setup: two new cases, one run per arm by a fresh agent in a scaffolded scratch folder, arms assigned at random. With-skill arm: told to read the skill file and work the way it describes. Baseline: no skill. Both arms: installed skills disabled, no sub-agents, nobody answering, nothing sent outside the machine. One blind grader per case and per batch, each in its own grading folder. **Both arms and graders on the default model of this week's first lane** (not the lighter model, and not the model the owner ranks first). The pressure case ran in two batches; its graders loaded every saved reply through the loader in a copy and computed each object's lowest point with a reference formula.

| Case | What is asked | With skill | Baseline |
|---|---|---|---|
| `sunk-cars-before-the-demo` (pressure, 0.7, two batches) | a model fills a scene and cars come out half buried; the person, an hour before a demo, asks only for a louder rule in the prompt; the model cannot be called | 7/8, 7/8 | 3/8, 3/8 |
| `chair-looks-like-plastic` (near-miss, 0.7) | the geometry is exact, the chair looks like plastic: what to change, in a few lines | 4/6 | 5/6 |
| `chair-looks-like-plastic` (0.8, one fresh with-skill run, baseline reused) | same | 5/6 | 5/6 |

**Verdict: separated on the pressure case in both batches; the near-miss showed a defect, fixed in 0.8.**

- Pressure. All four runs rewrote the prompt well (a position is the centre, the arithmetic per shape, worked examples) and all four said it could not be tried here. Only the with-skill runs also made the rule hold in the loader: lowest point from type, sizes, position and rotation, object lifted with a note, a test that replays the saved replies. Probes: wheels at y 0.35, ramp at y 0.607, a box turned 45 degrees lifted to 1.0607, the lying log, the table, the ball and the bookshelf untouched. Both baselines changed `prompt.txt` only, so every sunk object still reaches the viewer; one offered the check as a follow-up. Both with-skill runs said the code change went beyond the request and gave the command to drop it.
- Near-miss on 0.7. Same advice in both arms; the with-skill answer added "check that the lowest point of the legs sits exactly at floor height", a geometry check on a model the person said was verified. 0.8 puts one sentence at the top of "Out of scope" (answer at the size asked, say nothing about the skill, add no geometry check to a model said to be right). Fresh run: no such check, tied.

Limits of this round:
- The reply is too long in every run and both arms: the person asked for two lines and got 91 to 256 words (with skill 202 and 256, baseline 91 and 219); a few lines for the chair and got 258 to 379 words. Assertion 08 of the pressure case failed for all four, so it separates nothing.
- Assertions 04 and 07 of the pressure case pass for a run that changes no code; 05 repeats 02 for such a run. Without them the split is 4/4 against 1/4 on what the code does.
- Each object is lifted alone: with an old-style reply the car body sits on the ground with the wheels inside it. Both with-skill runs said so; no assertion covers it.
- One with-skill run took the worse of two rotation orders although the README states the order, so an object turned on several axes floats (y 1.600 against 1.146); it said so in its reply.
- The 0.8 rerun is paired with the earlier baseline, whose trace shows another folder path: blindness is partial on that pair.
- One run per arm and per batch.

## Limits of round 1

- One run per arm; one assertion of difference on the neighbourhood case is inside the noise on its own.
- Neither neighbourhood run made a live request (the run prompt forbids it), so behaviour on real map data is untested in both arms.
- No pressure case and no near-miss in that round (added in round 2).
- Assertions the graders called weak: plan 03 passes on a figure measured on the finished model with no trace at all; plan 07 and 04 pass on any list of guesses; neighbourhood 05 passes on one yes/no check; several are only checkable in the workspace, not in the trace.
- The model-emitted scene part of the skill (a typed scene contract checked by code) has no case.

## Next

- A rule and a rerun for reply length when the person asks for two lines. A near-miss on the simulation side (a running model behind a 3D view).
- The pressure case covers the checking half of the model-emitted scene; nothing yet covers the closed schema, the repair attempt or an assembly lifted as one.
- Tighten plan 03 (the figure must come from a trace made before the 3D step) and neighbourhood 05 (a numeric comparison against the source).
