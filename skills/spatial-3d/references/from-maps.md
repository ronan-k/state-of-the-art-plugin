# Map data to 3D

Read after section 4 of `SKILL.md`.

**Pipeline.** Address, geocode to a coordinate, fetch features in a bounding box (buildings, roads, water, green areas), project to a local metric plane, build geometry, render, show the ledger.

- **Geocoding and queries.** Use the public services politely: identify your application honestly, throttle, and cache every response on disk keyed by the query. For anything beyond a demo, use an extract or a hosted service instead of the public endpoints.
- **Projection.** Convert longitude/latitude to a local metric coordinate system around the centre point (metres, one origin). Do not extrude geometry in degrees: shapes stretch with latitude.
- **Footprints.** Close open rings, drop invalid or self-intersecting polygons (and count them in the output), keep holes (courtyards). Buildings with parts: build the parts, not just the outline, when the data has them.
- **Heights, in order of trust.** A stored height tag (measured); a level count times a stated storey height (inferred, state the number); otherwise a documented default (guessed). Apply the same rule everywhere so the result can be audited. Roofs: use the stored shape and height when present, a flat roof otherwise (guessed).
- **Ledger in the output.** Per class counts, and a per-object flag in the data so the viewer can style guessed buildings differently and the user can click one to see which rule gave its height.
- **Sanity checks the agent can run.** The area of rendered footprints equals the area of the source footprints within a small tolerance; no building has a height under a floor or over a plausible maximum without a stored value; the centre building is the one at the requested address (check by name or number).
- **Rendering.** Merge geometry per material to keep the scene light; the limit is draw calls, not triangles. Aim the first camera at the requested address. For the look of the page itself: `anti-slop-ui`.
- **Licence and privacy.** Open map data usually requires visible attribution and, for share-alike licences, that derived datasets stay open: read the licence of the source before shipping. A neighbourhood view of a private address is personal data when published with a name: do not publish one without the person's consent.
