# Dense data scenes: legibility first, then realism

A digital twin, an infrastructure view or any 3D scene that carries live numbers has a different gap from a showcase world. The film of a world is beaten by the live app on detail and light. The live data scene is usually beaten on something earlier: the picture is busy, so nothing reads as made. This note lists the causes seen in one observed case (a home-network scene whose first build had correct data and a flat look) and the fix for each. It is a checklist for the judge, not a recipe.

## What the first build looked like
Correct, honest data. Grey boxes with no material. One flat light. A dark empty background. Tiny always-on text cards on every object, so the cards were the picture. Cables running in loose curves. No object looked like the thing it stood for.

## Causes and fixes

| Cause | Fix | How to check |
|---|---|---|
| Every object carries a full text card | Two levels: a short name tag always on, fading with distance; the full card only on hover, on selection, or in a plan view. Move alerts to a side panel, not onto the objects | Screenshot the overview: count text boxes on objects; the target is one short tag each |
| Objects float: no contact with the surface | A soft contact shadow under every object that rests on something (a blurred dark disc, cheap, no extra pass). Only the lowest object of a stack gets one | Zoom to the base of an object: is there a dark seam where it touches? |
| Light is flat | One key light with soft shadows, a cool fill, an environment map, and a small warm practical light near the shelf or desk. A wall wash behind so the silhouette separates from the background | Compare the overview with the object silhouettes only: can each be told from the background? |
| Background is a void | A graded backdrop (lighter at the horizon), a floor that catches a little of the environment but not a hard mirror, fog tinted to the backdrop. Keep the floor reflection low: a strong one shows as a bright wedge | Look for hard bright shapes on the floor from three azimuths |
| Surfaces are plain colour | Procedural grain for wood, brushed metal, rubber, matte plastic; real manufacturer sizes; the real front panel (ports, bays, vents, indicator lights) | Zoom to arm's length: ports and labels readable? |
| Status lights do not glow | A small additive halo on each indicator light, scaled with distance, colour and pulse taken from the live state (not decoration: it must change when the state changes) | Force a failure in the test data: the light and halo change colour |
| Cables are spaghetti | Same bundle, tighter spacing, fixed spacing per cable, straps at intervals, colour by role, one visible route per cable group | Trace one cable by eye end to end in the overview |
| Camera only orbits | Named golden views plus a short guided visit that eases between them (see section 6 of the skill) | Run the visit and watch for clipping and abrupt turns |

## Rules that kept the data honest
- Anything not measured stays visibly marked as unconfirmed (a colour and a word), whatever the polish. Beauty never fills a missing fact.
- The look is changed in a copy and compared against the previous build in the same camera pose.
- The owner decides where the code lives and who may touch it. Read only what you were given access to; a diagnosis from the owner's screenshots is a valid deliverable.

## Questions to send back to the agent that built the scene
1. Which light sources exist, and is there a key, a fill and an environment map?
2. How many text objects are visible in the overview screenshot, and which of them can wait until hover?
3. Which materials are default grey, and what real material should each have?
4. Is there a contact shadow under each resting object, and a halo on each indicator?
5. What does the floor reflect, and is any reflection a hard-edged bright shape?
6. Are golden views stored as data, and does a visit between them run without clipping?
7. Which screenshots were taken, from how many angles, and what did the self-critique say was worst?
