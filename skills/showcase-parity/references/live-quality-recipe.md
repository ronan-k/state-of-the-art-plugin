# Live quality recipe: the realistic route (see stylized-look-recipe.md first)

A game frame is cheap because most of the "expensive" look is computed before the player arrives (baked) or faked with a few well-chosen screen-space tricks. A generated three.js page usually does the opposite: flat default lights, no shadows contact, raw textures, no colour pipeline. Apply the layers below in order; each one is verified with the same camera pose before and after.

## 0. Method: one change, one capture
1. Fix 3 golden poses (far, mid, close). Script a headless capture of them at the film's size (`renderAt` or a fixed camera) and save as `before-*.png`.
2. Apply one layer, re-capture the same poses, view both at 100%, keep the layer only if the frame is better and the frame time is inside the budget. Log it in the film-versus-live table (SKILL.md section 4).
3. Stop when the next layer changes less than the eye can see at 100%. The look comes mostly from layers 1 to 5.

## 1. Colour pipeline first (cheapest, biggest)
- Lighting in linear space, output in sRGB; colour textures flagged sRGB, data textures (normal, roughness, AO) not.
- Pick one filmic tone mapper (AgX or ACES; AgX desaturates highlights less harshly). Set exposure by looking at a mid-grey and a bright sky in the same frame, not by feel on one view.
- With a post-processing chain, tone mapping must happen once, at the end, after bloom and AO and before any effect that needs display colour (grain, a display-space LUT, FXAA). In three.js the stock output pass reads the tone mapping set on the renderer, and the renderer does not tone map what it draws into the composer's targets: leave the setting on, because turning it off removes tone mapping altogether. Turn it off only when a custom or third-party pass does the tone mapping itself; then it would be applied twice (washed-out or crushed image). Use half-float render targets so highlights survive until bloom.

## 2. Image-based light and materials
- One HDR environment (equirectangular, processed once into a prefiltered cube) as scene lighting and reflection. A single sun plus this environment beats ten point lights.
- Real PBR materials: base colour, roughness, metalness, normal. Vary roughness: uniform values read as plastic. Add a subtle tiling detail normal on large flat surfaces so they do not look like flat colour up close.
- Balance with the environment's strength rather than boosting lights: `scene.environmentIntensity` for everything lit by `scene.environment`. A material's `envMapIntensity` only acts on an `envMap` set on that material, so set one where a single material needs its own scale.

## 3. Baked light (what games do for static scenes)
- Bake in a headless modelling tool driven by script: global illumination, soft shadows and bounce into a second UV channel (lightmap) or into ambient-occlusion maps for static geometry. Budget by surface: about 4096 px for large surfaces, 2048 for medium, 1024 for small.
- The second UV set needs no overlaps and generous padding; check it in the exported file and again after optimisation. The usual glTF command-line optimiser prunes vertex attributes that no material in the file uses, so a lightmap attached later in code can lose its UVs: keep attributes when pruning (`prune --keep-attributes true`, or `optimize --prune-attributes false`). A safe route is to export through the modelling tool's own glTF exporter and then read the file back to confirm both UV sets exist.
- Bake every state a user can reach (door open and closed, lamp on and off) as separate maps with identical geometry, UVs and exposure; baked light does not update when something moves.
- Keep dynamic: moving objects, characters, time of day. Give them a cheap contact shadow and the same environment light so they do not look pasted on.
- If baking is out of reach, bake only ambient occlusion: it already removes most of the "floating" look.

## 4. Shadows
- One directional light with cascaded or tightly fitted shadow frustum around the camera, not a huge map over the whole world. Tune bias and normal bias on the real scene to remove acne and peter-panning; view the shadow camera helper once.
- Add a soft contact shadow (blurred depth under objects) for props and characters; it grounds objects more than resolution does.
- Fade shadow distance instead of cutting it; shadows far away are invisible and expensive.

## 5. Screen-space finish (order matters)
Scene → ambient occlusion → bloom (threshold high, low strength) → tone map → optional subtle grain and vignette. Where anti-aliasing goes depends on the pass: the stock SMAA pass works in linear colour and sits just before the output pass, FXAA needs display colour and sits just after it. Keep each effect restrained: bloom that is visible as an effect is too strong. Use a modern anti-aliasing pass or MSAA; unfiltered edges are the loudest "not a game" signal. In the WebGPU renderer the same chain is a node pipeline; set the output transform deliberately instead of assuming order.

**Choose the renderer and pin the three.js version before planning ambient occlusion.** Release 188 (December 2026) removed the three WebGL ambient-occlusion passes; their replacements are nodes that need the WebGPU renderer. On WebGL, stay on 187, bake the occlusion (section 3) or use a third-party pass. After any upgrade, capture the golden poses again before judging: the same release also changes how occlusion and ambient light act on materials.

## 6. Detail and budget (keeps 60 fps while looking dense)
- Optimise assets with a command-line glTF processor: dedupe, prune, resize textures to what the screen can show, compress textures to GPU formats, compress geometry. Run its inspect report first; it says whether the scene is geometry-bound, texture-bound or draw-call-bound, which decides what to cut.
- Instancing for repeated objects; merge static meshes that share a material; fewer materials means fewer draw calls. Levels of detail with cross-fade; frustum and distance culling.
- Cap pixel ratio (about 2), use adaptive resolution while the camera moves, and measure frame time per pass.
- Budget as numbers: draw calls, triangles, texture memory, frame ms on a stated mid-range device. Write them in the table; a change that breaks the budget is rejected the same way a visual regression is.

## 7. Check it like a skeptic
- Verify the headless browser uses the real GPU; software rendering changes both look and timing.
- Compare before and after captures of the same poses at 100%; read the numbers from the page rather than estimating: `renderer.info.render.calls`, `.render.triangles` and `.memory.textures` on WebGL; on the WebGPU renderer `render.calls` adds up since the start, so read `render.drawCalls`. With several passes on WebGL, set `info.autoReset = false` and call `info.reset()` once per frame, or the figures may describe the last pass only.
- Give a fresh judge only the captures and ask which looks like a shipped game and which like a tech demo, and why. Fix the named reason, not the whole scene.
