# A worked session with a headless modelling engine

A concrete run of the section 2 loop, so an agent knows what "text in, text out, and undo" looks like. The engine used here is Sculta, a pure-Rust headless modeller (about 1.7 MB native, also a WASM build on npm) with a command line and a four-tool MCP server. It was run in a scratch folder with `npx` and nothing else installed. Treat it as one example of the class in section 1, not as a recommendation: check maintenance and licence first, and measure on your own task.

## What was run

1. **One-shot build from the command line.** The README's flange example (a plate with one large and four small holes) evaluated in about 37 ms and wrote a mesh file, a four-view PNG and a dimensioned SVG. The text result already carries the checks: per part, watertight flag, non-manifold count, genus, volume, bounding box, and tags per face group.
2. **MCP session, create then modify.** Through the `eval` tool, a box with a bevelled top rim and a lid placed on it (`on(base)`), with `out` and `scene` set so build, render and export happen in one call. A second `eval` added a through-hole to the base. The reply was a delta: the changed part, its new volume and face count, and a line saying the earlier render and export were now stale.
3. **Lint.** The `inspect` tool with `lint: true` returned zero findings and a contact graph (`base<->lid=CONTACT`). This is the "floating or intersecting part" check of section 2, step 4, read from the engine instead of guessed from a picture.

## What to copy

- **Select by named intent.** Edges and faces are chosen with words (`top_rim`, `vertical`, `top`), never vertex indices. The first attempt failed because a selector was passed as a number: the error message was clear (`bevel(): expected string`) and the fix was one edit. Read the spec command once (`spec` prints a short language reference) before writing, instead of guessing syntax.
- **Strict mode on.** An invalid result is rolled back, so the agent never builds on a broken mesh.
- **One call per round.** Build, check, render and export together keeps the loop to one turn and the context small. Four tools with a short schema cost far less than a large tool surface.
- **Read the stale line.** The engine tells you when a render or export no longer matches the model. Re-export before you report.

## Observed limits

- Syntax is specific to the engine and takes one failed attempt to learn.
- In the run above the diff line printed a wrong "before" volume (a cosmetic bug); recompute volumes from the part line, not from the diff.
- The README's headline numbers (fewer completion tokens, higher pass rate than scripted Blender) are the authors' own and were not reproduced here. Use the section 1 protocol before relying on them.
- It models polyhedral and CAD-style solids. Organic shapes, animation and photoreal rendering are out of scope.
