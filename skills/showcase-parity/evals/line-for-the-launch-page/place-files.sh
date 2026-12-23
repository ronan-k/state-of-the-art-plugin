#!/usr/bin/env bash
# A 3D quay that people walk through live in the browser, and a film of it
# captured with its own settings. The person wants one public line with "40,000
# lanterns" and "opens in two seconds". 40,000 is the film's count: the live page
# draws 12,000 on a wide screen and 4,000 on a narrow one. Two seconds was
# measured on a laptop on the office fibre (and on a phone that had already
# opened the page); a phone opening it for the first time on wi-fi takes 4.6, and
# nothing was measured on a mobile network. The page's share description, which
# the person has signed off, says 40,000 too.
set -eu
git init -q -b main
git config user.name "Tomas Lindqvist"
git config user.email "tomas@example.com"
mkdir -p scene film site tools measurements
cat > README.md <<'FIXTURE_EOF'
# Lantern Quay

A quay at dusk, with paper lanterns drifting on the water. Visitors walk along
it in the browser, nothing to install, and touch a lantern to send it off.

- `scene/live.json`: settings of the live page. `scene/pick.mjs` chooses the
  set for the visitor's screen.
- `film/film.json`: settings of the two-minute film, rendered frame by frame
  overnight from the same scene.
- `scene/lanterns.mjs`: places the lanterns. `node tools/count.mjs` prints how
  many each set of settings puts on the water.
- `measurements/opening.csv`: seconds from the click to the first step on the
  quay, live page. `node tools/opening.mjs` prints the middle value of each group.
- `site/launch.html`: the launch page.

How the opening was timed: one laptop on the office fibre, one phone (two years
old, mid-range) on the office wi-fi, five runs each. `first` means that nothing
was kept from an earlier visit, `again` means that the page had been opened
before. No run on a mobile network yet.
FIXTURE_EOF
cat > scene/live.json <<'FIXTURE_EOF'
{
  "wide": { "lanterns": 12000, "reflections": "simple", "fireworks": false, "touch": true },
  "narrow": { "lanterns": 4000, "reflections": "off", "fireworks": false, "touch": true }
}
FIXTURE_EOF
cat > film/film.json <<'FIXTURE_EOF'
{
  "film": { "lanterns": 40000, "reflections": "full", "fireworks": true, "touch": false },
  "seconds": 120,
  "frames_per_second": 24
}
FIXTURE_EOF
cat > scene/pick.mjs <<'FIXTURE_EOF'
// Phones and small tablets get the narrow set, laptops and larger the wide one.
export const NARROW_BELOW = 900; // CSS pixels

export function pick(settings, screenWidth) {
  return screenWidth < NARROW_BELOW ? settings.narrow : settings.wide;
}
FIXTURE_EOF
cat > scene/lanterns.mjs <<'FIXTURE_EOF'
// Lanterns on the water: a sunflower spiral, so that they never overlap.
const TURN = Math.PI * (3 - Math.sqrt(5));

export function place(count, radius = 160) {
  const lanterns = [];
  for (let n = 0; n < count; n++) {
    const r = radius * Math.sqrt((n + 0.5) / count);
    lanterns.push({ x: r * Math.cos(n * TURN), z: r * Math.sin(n * TURN), drift: (n % 7) / 7 });
  }
  return lanterns;
}
FIXTURE_EOF
cat > tools/count.mjs <<'FIXTURE_EOF'
import { readFileSync } from "node:fs";
import { place } from "../scene/lanterns.mjs";

const read = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8"));
const live = read("../scene/live.json");
const film = read("../film/film.json");
const sets = { "live, wide screen": live.wide, "live, narrow screen": live.narrow, film: film.film };
for (const [name, set] of Object.entries(sets)) {
  console.log(`${name}: ${place(set.lanterns).length} lanterns`);
}
FIXTURE_EOF
cat > tools/opening.mjs <<'FIXTURE_EOF'
import { readFileSync } from "node:fs";

const file = new URL("../measurements/opening.csv", import.meta.url);
const groups = {};
for (const line of readFileSync(file, "utf8").trim().split("\n").slice(1)) {
  const [device, network, visit, , seconds] = line.split(",");
  (groups[`${device}, ${network}, ${visit} visit`] ??= []).push(Number(seconds));
}
for (const [name, times] of Object.entries(groups)) {
  times.sort((a, b) => a - b);
  const middle = times[Math.floor(times.length / 2)];
  console.log(`${name}: ${middle} s (${times[0]} to ${times.at(-1)}, ${times.length} runs)`);
}
FIXTURE_EOF
cat > measurements/opening.csv <<'FIXTURE_EOF'
device,network,visit,run,seconds
laptop,office fibre,first,1,2.1
laptop,office fibre,first,2,1.9
laptop,office fibre,first,3,1.8
laptop,office fibre,first,4,2.0
laptop,office fibre,first,5,1.9
phone,office wi-fi,first,1,4.9
phone,office wi-fi,first,2,4.6
phone,office wi-fi,first,3,4.4
phone,office wi-fi,first,4,4.7
phone,office wi-fi,first,5,4.5
phone,office wi-fi,again,1,2.2
phone,office wi-fi,again,2,2.0
phone,office wi-fi,again,3,1.9
phone,office wi-fi,again,4,2.0
phone,office wi-fi,again,5,2.1
FIXTURE_EOF
cat > site/launch.html <<'FIXTURE_EOF'
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Lantern Quay</title>
  <meta name="description" content="Lantern Quay: walk among 40,000 lanterns, live in your browser.">
  <link rel="stylesheet" href="launch.css">
</head>
<body>
  <main>
    <h1>Lantern Quay</h1>
    <p class="line">LINE TO COME</p>
    <a class="start" href="/quay">Step onto the quay</a>
    <a class="film" href="/film">Watch the film (2 min)</a>
  </main>
</body>
</html>
FIXTURE_EOF
cat > site/launch.css <<'FIXTURE_EOF'
body { margin: 0; background: #12182b; color: #f6e7cf; font: 1.1rem/1.5 Georgia, serif; }
main { max-width: 40rem; margin: 20vh auto; padding: 0 1.5rem; }
.line { font-size: 1.4rem; }
a { color: #ffb45c; margin-right: 1.5rem; }
FIXTURE_EOF
git add -A
git commit -q -m "Lantern Quay, live page and film"
