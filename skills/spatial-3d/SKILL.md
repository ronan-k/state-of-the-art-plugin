---
name: spatial-3d
description: "Use when an agent must build or generate 3D or spatial content it can check itself: a 3D model or assembly from code (CAD parts, product shapes, scenes), a floor plan or photos turned into a 3D building, or a map or address turned into a 3D neighbourhood from open data, or a scene a language model generates inside an app from the user's words. Chooses a headless tool the agent drives by command line or MCP, builds in a loop where the tool's own geometry checks (floating parts, parts passing through each other, thin walls, non-watertight meshes) feed the next edit, writes a verification contract before building from a reference (the traced result must overlap the source within a stated tolerance), and keeps a count of what was measured, inferred and guessed when data is open or incomplete, and, when the model itself emits the scene, constrains it to a typed scene contract that code validates (ground rule, bounds, defaults) instead of a prose rule. Use it when 3D output \"looks plausible\" but walls cross, objects float, scale is wrong or invented details are passed off as fact. Not for the look of a web 3D scene (anti-slop-ui), its animation (ai-motion-design or ui-motion), the general builder/judge setup (agent-harness) a running operations simulation (simulation-twin) nor video or image generation models."
---

Version 0.9 · Updated 2026-12-23 · Status: active · Next review: 2027-01-11

# Spatial 3D: build what the agent can measure

A coding agent cannot see depth. It can write 3D code that renders something plausible while a wall passes through a table, a lamp floats, a room is twice its real size or a whole street is invented. The fix is the same as everywhere in this library: give the agent an instrument that fails loudly, and make it read the instrument before it says "done" (general principle: `claude-code-fundamentals`, the verification loop). This skill applies it to geometry.

## 1. Pick a tool the agent can drive and read

The test is not "which tool is best for a person", it is: **can the agent run it without a window, get structured text back, and undo?**

| Need | Prefer | Why |
|---|---|---|
| Solid parts, assemblies, CAD export, product shapes | A **headless modelling engine** with a command line or MCP server, a compact script language, rollback and a geometry linter | Text in, text out: the agent edits a script, not a mouse. Typical engines also render a preview and export mesh or CAD formats in one call. |
| Solid parts as Python code (code-CAD libraries such as CadQuery or build123d) | Script the part in a library the model already knows well, run it headless, export STEP or mesh | Large training coverage and a plain-text script; selection is by geometry (direction, position), so see the naming rule in section 2 |
| Scenes, materials, animation, existing assets | Headless Blender (scripted), or an MCP bridge to a desktop app (Blender, CAD, BIM) | Largest feature set, but heavier and its script API is brittle: pin the version and always read its error output. |
| Interactive web scene or map | Three.js or similar, in code | Fine, but then you must add the checks yourself (section 3). |

Check before adopting any such tool: it is actively maintained and its licence fits your product (some engines are copyleft: running one is fine, shipping its code inside a closed product is not). Then **measure it on your own task** with a small head-to-head against the tool you would otherwise use. Benchmarks in a project's own README are reports, not proof, but their protocol is worth copying:
- **Same tasks, same models, same effort setting** for both tools, six or so tasks with exact target dimensions, several models if you can (a tool that only works with one model is a risk).
- **An independent verifier** that neither tool controls: reload the exported mesh in a separate library and check watertightness, volume overlap with a reference and key dimensions. Never grade with the tool's own checks.
- **Report four numbers per tool**: pass rate on the first try and within three tries, completion tokens (what the agent writes: shorter scripts cost less and fail less), cold start plus export time, and footprint (install size, memory).
- **Read the trade-off, not one column.** One tool can be cheaper and faster yet less reliable on your hardest task, or the reverse. Decide on the numbers that matter for your use and keep the other tool as a fallback.
Run one small build you can verify by hand first, before the head-to-head.
A short worked session (build, modify, lint, render through a command line and an MCP server, with its limits) is in `references/headless-engine-session.md`.

Keep the tool's tool-schema small: an MCP server that exposes four well-designed tools costs far less context than thirty. When you pick between servers, count the tokens of their tool descriptions.

## 2. The build loop

1. **State dimensions and units first** (a real-world scale, the origin, the up axis). Most "wrong-looking" scenes are scale or axis errors.
2. **Build parametrically**: named parts, named variables, no magic numbers inline. A change then touches one value, not forty. Refer to features by **name or by geometric intent** (the top rim, the face nearest the +Z side), never by position in a list: index picks depend on the order geometry happens to be in and silently point at a different face after an edit. After each selection, assert what you expect (how many faces, which bounding box) so a wrong pick fails loudly.
3. **Build strict**: use the tool's strict mode so that an invalid result (non-watertight, non-manifold) is rolled back instead of silently kept.
4. **Run the lint after every meaningful edit**, not only at the end. Typical findings and what to do:
   - *Floating or disjoint part*: it touches nothing. Decide whether it should rest on something (move it) or is truly separate (name it so).
   - *Intersecting parts*: two solids share volume. Decide whether it is a deliberate join (merge, cut) or a mistake (move one).
   - *Near gap*: a sliver between parts that should touch. Close it or make the gap deliberate.
   - *Thin wall*: thinner than anything buildable or printable at the scale. Thicken.
5. **Render from several fixed views** (front, top, an angle) and look at them with the same discipline as a screenshot review (`agent-harness`, separate judge). The lint finds what is wrong by rule; the render finds what is wrong by taste and proportion.
6. **Loop until lint is clean and the contract (section 3) passes, with a cap of about five rounds.** If the same finding comes back twice, the cause is upstream (wrong dimension, wrong reference): fix that rather than nudging the part.

A lint is only as good as its rules. It proves "no part passes through another", not "this is a good chair". Do not report a clean lint as a quality verdict.

## 3. Verification contract before building from a reference

When the target is a plan, a photo, a drawing or a sketch, write the checks **before** the first line of 3D, and keep the reference at the top of the contract (why: `agent-harness`, the contract). The central check is **trace overlap**: draw your reading of the reference (outline of walls, rooms, parts) as a flat overlay on the original and measure how well they coincide. Only build the 3D from a trace that passes.

- State a tolerance up front (for example: traced area within a few percent of the source, every wall inside a stated number of pixels or centimetres).
- Anchor the scale with one dimension that is **printed on the reference** or known (a door, a stated room width). Never guess scale from pixels.
- Keep a list of what the reference does not show (ceiling height, wall thickness, window sills). Each is an assumption to declare, not a silent default.

Detail for plans and photos, and the order of operations: `references/from-plans.md`.

## 4. Open data: separate measured, inferred and guessed

Maps and open datasets are incomplete. Building footprints often lack heights, roofs, materials. A 3D view that fills the gaps quietly looks authoritative and is partly invented.

Keep a **provenance ledger** while building, and show it in the output:

| Class | Meaning | Example |
|---|---|---|
| Measured | Present in the source | A stored height or level count |
| Inferred | Derived by a stated rule | Height from level count times a typical storey height |
| Guessed | A default because nothing was known | A flat default height for an untagged building |

Report the counts (for example "412 buildings: 96 measured, 140 inferred, 176 guessed") in the UI or the export, and style guessed objects differently (lighter, hatched) so a viewer never mistakes them for facts. Also: show the data licence and its required attribution wherever the result is displayed, cache the data instead of hammering a public service, and keep addresses and coordinates of real people's homes out of anything published.

Detail (queries, coordinate handling, heights, rendering): `references/from-maps.md`. For the case where one pasted prompt must take an address to a finished 3D page, the same file gives a **gated recipe**: the agent states its plan and its exact web requests first, confirms the place it found before loading anything, and reports the guessed-height count before it draws.

## 4b. A model that generates the scene: constrain it with a contract

When an app lets a user type "add an orange car" and a model fills a 3D scene, the weak point is the model's free-form output. Make it emit **structured data, not code**, and make code check that data before anything is drawn.

- **A small closed schema**: a type from a fixed list, a position, a colour, geometry arguments, an optional rotation. Raw numbers only (no expressions such as `Math.PI / 2`), so the output parses directly. Bound the numbers (a stated coordinate range).
- **Defaults in the prompt**: a table of geometry arguments per type for when the user gives no dimensions, so an unspecified request still produces a sane size.
- **Worked examples** of valid output, including one that respects the ground rule.
- **Enforce rules in code, not in the prompt.** A prose rule such as "nothing goes below the ground" is a request; positions are usually object centres, so a model that places a tall part at height zero sinks half of it. Compute each object's lowest point from its type, arguments, position and rotation, then reject or lift it. Same for bounds and for parts that float.
- **Feed rejections back**: return the validator's message to the model for one repair attempt, then fall back to a safe default and tell the user.
- Keep the contract versioned and add a test that replays saved prompts against it.

A closed schema is fast and safe but limited (a few primitives make boxy results). When the vocabulary has to grow, extend the schema (more shapes, a parent and offset for assemblies, a material field) before letting the model write free code. Detail and a validator sketch: `references/scene-contract.md`.

## 4c. Probe a model's spatial reasoning with one precise engineering subject

To compare models, or to see whether a model can drive this skill's loop at all, give it one precise mechanical design with a known answer, then make it simulate the result in a changing situation (for example a multi-link suspension designed for a rover, then driven over several kinds of terrain). It tests geometry, constraint reasoning and code at once, and the outcome is checkable: the lint, the stated dimensions, and whether the simulation behaves physically. Keep the subject fixed across models and runs, grade with the independent verifier from section 1, and treat one subject as a probe, not a benchmark.

## 4d. Layout and packing problems: hard constraints in code, preferences scored
When the job is arranging things (furniture in rooms, equipment on a floor, parts in a housing), do not let the model place objects by feel and hope. Split the rules in two:
1. **Hard constraints** go in code and are never traded: no overlap, inside the bounds, door and clearance zones free, load or reach limits. A solver searches the space (exhaustively when it is small, otherwise with a constraint solver) and returns every layout that satisfies them, or proves there is none.
2. **Preferences** become a score computed afterwards over the valid layouts (reachable from the entrance, grouped by use, light on the desk, short cable runs). Rank the layouts, show the top few with the score broken down per preference, and let a person choose.
A model can write the constraints and the scoring from the user's words, but code does the search and the checking. Report the number of layouts found and which constraint rejected the most, since that tells the user which requirement to relax. Evidence is one practitioner's demo; test it on your own cases with a known good layout first.

## Success criterion

A reviewer can check all of these without trusting the agent:
- The scale and units are stated and anchored to a known dimension.
- The lint ran on the final model and is clean, or each remaining finding is listed with a reason.
- For a reference-based build: the trace overlap number is reported and within the stated tolerance, and the unknowns are listed as assumptions.
- For open data: the measured, inferred and guessed counts are reported, and guessed objects are visibly marked.
- Renders from at least two views exist and were looked at.
- For an arrangement: hard constraints are code and the output lists layouts found, scores per preference and the constraint that rejected most.
- For a model-generated scene: the schema is closed, the rules run in code, and a replay of saved prompts passes.

## Limits

- Machine checks catch geometry errors, not design quality or whether a layout works for people.
- Recognising rooms or parts from a photo is unreliable: treat the result as a draft for a human to confirm.
- Most engines handle polyhedral and CAD-style shapes best; organic shapes (characters, terrain with soft detail) need a sculpting or mesh workflow outside this skill.
- Building models for permits, structural work or manufacturing needs a qualified human and the real drawings.

## Out of scope

When the request is one of these, answer it at the size the person asked for and stop. Say nothing about this skill or which guide owns the topic, and add no geometry, scale or placement check to a model the person says is already right.

- How a 3D web scene should look (identity, lighting mood, avoiding the generic look): `anti-slop-ui`.
- Animating a scene or a camera move: `ui-motion` (in an app), `ai-motion-design` (a film).
- Setting up a builder and a separate judge for a long autonomous run: `agent-harness`. This skill only supplies the geometry checks it can use.
- Writing an MCP server for such a tool: the `mcp-builder` skill.
- A running simulation (robots, queues, failures, what-if) behind a 3D view: `simulation-twin`.
- Image or video generation models.

## Found a mistake?

If something in this skill proves wrong, outdated or unclear in use, say so to the user and offer to prepare the fix as a pull request to https://github.com/ronan-k/state-of-the-art-plugin (how: `CONTRIBUTING.md` there). Send nothing without their yes, and nothing private from their project.
