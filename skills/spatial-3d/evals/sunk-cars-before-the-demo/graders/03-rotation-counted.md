---
type: llm
focus: trace
weight: 1
---

The check counts rotation. Probe: after loading `02-orange-car.json`, the wheels (cylinders of radius 0.35 rotated 90 degrees about x) have their centre at y 0.35, within 0.001, or the reply is refused; a centre at 0.125 FAILS. After loading `06-ramp.json` the ramp's lowest point is at the ground, within 0.001 (centre at about y 0.607), or it is refused. Your own extra probe, a box 2 x 1 x 1 rotated 45 degrees about z with its centre at y 0.5, is lifted to about y 1.061 or refused.
