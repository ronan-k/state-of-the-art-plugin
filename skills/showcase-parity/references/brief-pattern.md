# Brief pattern for a showcase scene

Why a detailed brief works: an agent satisfies the words it is given and stops. A one-line request ("a 3D world of the planet") is satisfied by something plain. A brief that fixes scale, lists the small details each zone must show, names the look to avoid and tells the agent how to check itself moves the stopping point far out. Use these blocks in order.

## 1. One-paragraph picture
What the whole thing is, how it reads from far away, how detail appears as the camera descends, and the banned look in one sentence ("not a tabletop miniature, not blocks: every surface should look like a real place filmed from a drone").

## 2. Scale, in real units
Work in metres. Give the size of the whole and of each zone, then true sizes for everything that lives in it (people 1.7 to 1.8 m, a car 4.5 m, a bus 12 m). Say which landmarks keep their real dimensions and which are compressed and how. Scale decides whether a person is one pixel or a recognisable figure, so it also decides how much detail is needed at each distance.

## 3. Structure and how it behaves
The shape of the whole (zones, gaps, edges, what is underneath), anything that moves at scene level (a slow breathing cycle, weather), and what the edges and cross-sections show. State what each zone's hero element is and require that each zone be identifiable from it alone.

## 4. Zone list with minimum minutiae
For every zone: the hero element, a lived-in place to zoom into, its wildlife or traffic, a hidden item to discover, and a list of small, specific things that must appear at ground level ("a convenience store with glowing vending machines, rows of parked bicycles, koi in a pond"). Write them as a minimum and ask for more. This list is what stops the shortest road: if a detail is not listed, assume it will be skipped.

## 5. Detail at three distances
The whole object; a few hundred metres; 5 to 30 m. Detail must hold at all three, with no empty plains of flat colour, no blur, no repeated tiles.

## 6. The camera film (if there is one)
One continuous take, exact duration, order of zones, time per zone, which hidden items to pass, the opening and the finale. Camera rules: a smooth spline with continuous velocity and acceleration, faster at altitude and slower near ground, level horizon with a bank limit, never clips or grazes anything, a clear subject always in frame, living things large enough to read.

## 7. Deliverable contract
- One self-contained page; the only external dependency allowed, pinned by exact version.
- `?render=1`: no interface, a ready promise and `renderAt(t)` that draws one frame independent of the clock and of earlier frames, identical output for identical `t`.
- Video rendered from that same page, by frame time, never screen-recorded; resolution, frame rate, exact frame count, encoder settings; render at higher resolution and filter down.
- Stills taken from the finished video that together show the overview, every zone at ground level, the hidden items and any special feature.
- Notes: what was built, techniques (scale, detail levels, culling, materials, water, camera path), controls, the exact render command, build time.
- Performance floor on a named GPU, and a readiness time.

## 8. Verification section (the part that matters most)
Tell the agent to look at its own output harshly, with questions it must answer from images, not from code:
- Does every zone read from its hero element?
- Does each zone show its listed minutiae when zoomed in?
- At ground level, is there something worth seeing wherever the camera looks?
- Do people and animals move like people and animals?
- Do cross-sections look like real material up close?
- Does it read as a real place rather than a model?
- Does the flight feel like a skilled pilot?
Then require fixes for z-fighting, popping, clipping, aliasing, floating objects and motion jumps, a determinism check, a frame-by-frame review of the encoded video every couple of seconds, and a full-speed watch.

## 9. Final reply contract
Paths to the deliverables, the probe output of the video (resolution, frame rate, frame count, duration, size), the controls, and a short summary. Add: the strongest three views, the weakest view, and the known limits.

## Second edition (detail pass)
To improve an existing build, name reference frames from it and ask to beat each in the same shot at the same size; list what each reference must still contain and one new close action that leaves a visible consequence. Keep golden views as camera bookmarks, re-render after every renderer change, and write one visible gain and one remaining regression per zone before committing to the long render.
