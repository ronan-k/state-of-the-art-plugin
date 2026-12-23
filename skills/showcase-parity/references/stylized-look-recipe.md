# Stylized and schematic look: the default for data and product visualisations

The realistic route (`live-quality-recipe.md`) is easy to get wrong: a generated scene that aims at photographic realism with procedural geometry lands in the uncanny "old life-simulator" look. Stylised animation-game looks (toy-like, rounded, flat-lit) hide missing detail on purpose, run fast and read well at small size. When the scene shows data, a system, a place as a diagram, or a product, choose stylised or schematic first.

## 0. Choose the look explicitly, and write it down
| Look | Use when | Cost of getting it wrong |
|---|---|---|
| Schematic | Data and relationships matter more than place: few flat colours, simple solids, labels, thin lines | Looks bare if shapes are not carefully proportioned |
| Stylised (toy, diorama, animation-game) | A place or object must feel alive but you have no photographic assets | Cheap-looking if the palette is wide or shading is muddy |
| Realistic | You have real scanned or authored assets, baked light and a budget | Uncanny, "old game" look with procedural content |

Record the choice and a one-line reference ("rounded toy diorama, five colours, one warm light") in the brief. If the owner's word is ambiguous ("like a video game"), ask or show two small stills (stylised and realistic) before building everything.

## 1. Shapes: simplify and round
- Build from a few primitives: boxes with bevelled or rounded corners, cylinders, spheres, capsules. One corner radius family across the whole scene.
- Exaggerate proportions (chunky bases, oversized key elements) so the hero of each zone reads from far away. Remove detail that cannot be seen at the default distance instead of adding more.
- Keep scale consistent between objects; mixed levels of detail look broken in a stylised scene.

## 2. Colour: a small, fixed palette
- 4 to 7 hues plus neutrals, defined once as tokens (see `design-md`); the same colour always means the same thing (data category, state).
- Soft, slightly desaturated tones for large areas, one saturated accent for what the viewer must see first. Dark-on-light or light-on-dark, not both.
- Avoid noise, photo textures and gradients that are not part of the system. Flat or two-tone surfaces are the look.

## 3. Shading: toon bands, matcaps or flat
- Toon shading: quantise light into two to four bands using a small gradient texture with nearest-neighbour filtering (linear filtering blurs the bands and the effect disappears). Pair with one directional light and a soft hemisphere or ambient fill.
- Matcap materials give consistent clay, plastic or glossy looks with no lights at all, and cost almost nothing; good for many objects on weak devices.
- Pick one light direction for the whole scene and keep it; shadows are either soft or sharp, not both. Cheap blob or contact shadows under objects do most of the grounding.
- No physically based extras (no strong reflections, no ambient occlusion noise) unless they are part of the look.

## 4. Outlines (optional, strong signature)
- Inverted hull: duplicate each mesh slightly larger, cull front faces, solid dark colour. Cheap, follows the camera, works for the silhouette only.
- Screen-space edge detection on depth and normals: also draws inner creases; check that line width stays constant when the window is stretched or resized.
- Keep line colour a darker tone of the object, not pure black, for a softer look; keep one line weight everywhere.

## 5. Light and camera
- Soft, high-key light; low contrast; a gentle gradient backdrop or fog in a palette colour so depth reads without detail.
- For schematic and diorama views, a fixed or lightly constrained three-quarter or isometric camera (equal angles, orthographic or narrow field of view) with limited orbit. It removes the free-camera failures that expose procedural scenes (see SKILL.md section 5).

## 6. Motion carries the quality
Animation makes a stylised scene feel like a product rather than a diagram.
- Ease everything; no linear movement. Use spring or critically damped motion for hover, selection and camera transitions; short durations (150 to 400 ms), slightly longer for large moves.
- Micro-motions: idle bobbing or breathing at a very small amplitude, squash and stretch on appearance, staggered entrances (30 to 80 ms between items), a brief scale pulse on data change.
- Respond to every input: hover lift, press, selection glow, tooltip. Honour reduced-motion settings by turning idle loops off and shortening transitions.
- Animation is a pure function of time, as in SKILL.md section 2, so it can be captured and tested.

## 7. Verify
- Capture three golden poses; check at 100% that silhouettes read in grayscale (desaturate the capture), that no more than the palette's colours appear, and that outlines and bands are consistent at every distance.
- Count materials and palette colours from the scene itself and compare to the brief; a palette that drifted is a defect.
- Ask a fresh judge only: "does this look like one coherent illustration? name anything that breaks the style". Fix the named item.
- Check frame time and draw calls as in `live-quality-recipe.md` section 6; stylised scenes should be well under budget, and if not, something realistic crept in.

## 8. Environment and grounding (what a measured first run showed was missing)
A stylised object on a flat plane reads as a clip-art render. In a one-round test, adding these moved a fresh judge from 4 to 6 out of 10; the object itself was unchanged.
- **Horizon**: fade the sea or ground to the sky colour with scene fog (not a hard coloured edge); keep fog off the hero objects.
- **Shadows**: no hard-edged blob on a flat ground. Use a soft shadow (in three.js `PCFShadowMap`, which is soft since the separate soft type was retired, or VSM, with which every receiver also casts; wide radius) plus a small dark contact shadow under each object; the ground-contact shadow does most of the grounding.
- **Rock, trunks, bases**: vertex-colour a dark-to-light ramp and add two or three stepped bands instead of a smooth cone; an overhang or a root at the tip.
- **Water**: a waterline for every floating thing (hull sunk into the plane, a wake behind a moving boat). Do not add a decorative ring or halo to fake one: in the test it rendered as a broken arc and made the frame worse. Look at any added effect at 100% before keeping it.
- **Light effects** (lighthouse beam): soft additive cone with a radial falloff, ending where it hits something.
- Still open after that round (the 6 out of 10 ceiling): lit interior, animated water surface, repeated trees that vary in size and lean, clouds with depth. Pick one as the scene's signature element before the first build (`anti-slop-ui` step 4).
