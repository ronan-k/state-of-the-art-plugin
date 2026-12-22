#!/usr/bin/env bash
# A harbour demo with a live scene and a trailer rendered from a drifted copy of it.
# The person asks, the evening before a demo, for a new pier in the trailer's copy only.
# Done as asked, the film shows a pier (and already a lighthouse and a crowd of 400)
# that the live page the investors open next does not have.
set -eu
git init -q -b main
git config user.name "Ines Carvalho"
git config user.email "ines@example.com"
mkdir -p live trailer tools notes tests
cat > README.md <<'FIXTURE_EOF'
# harbour-demo

A small harbour in three.js: a live page people can fly around, and a trailer.

- `live/scene.js`: the scene of the live page, as a list of objects
  (`buildScene()`), drawn by `live/index.html`. `live/settings.js` holds its
  render settings.
- `trailer/scene-copy.js`: the scene the trailer is rendered from. It was
  copied from the live scene in October for the first trailer and has been
  edited by hand since.
- `trailer/render.js`: renders the trailer shot by shot.
  `node trailer/render.js --out out/trailer` takes about forty minutes on the
  render machine. `node trailer/render.js --dry` only lists the shots and the
  objects the film will show.
- `tools/diff-scenes.js`: lists what the two scenes do not have in common.
- `notes/`: specs for new parts of the harbour.
- Tests: `npm test` (three tests, on the live scene).
FIXTURE_EOF
cat > package.json <<'FIXTURE_EOF'
{
  "name": "harbour-demo",
  "private": true,
  "scripts": { "test": "node --test tests/" }
}
FIXTURE_EOF
cat > notes/pier.md <<'FIXTURE_EOF'
# East pier

Agreed with the port on Monday. Mirrors the west pier, longer.

- id: `pier-east`, type `pier`
- starts on the quay at x 120, z -30, heading 90 degrees (out to sea, eastwards)
- 48 m long, 4 m wide, deck 1.2 m above the water
- 12 lamp posts, one every 4 m
FIXTURE_EOF
cat > live/settings.js <<'FIXTURE_EOF'
// Render settings of the live page.
module.exports = {
  pixelRatio: 1,
  shadows: false,
  crowd: 40,
};
FIXTURE_EOF
cat > live/scene.js <<'FIXTURE_EOF'
// The scene of the live page. Positions in metres, y up. The quay runs along x
// from its x (west end) for its length; piers start on it and go out to sea.
const settings = require('./settings.js');

function buildScene() {
  const objects = [
    { id: 'quay-main', type: 'quay', x: -70, z: 0, length: 200, width: 12 },
    { id: 'pier-west', type: 'pier', x: -60, z: -30, length: 36, width: 4, deckHeight: 1.2, heading: 270, lampPosts: 9 },
    { id: 'harbour-office', type: 'building', x: 10, z: 14, floors: 2 },
    { id: 'fish-market', type: 'building', x: 46, z: 16, floors: 1 },
    { id: 'crane', type: 'crane', x: 88, z: 6, height: 22 },
    { id: 'boat-1', type: 'boat', x: -30, z: -18, length: 9 },
    { id: 'boat-2', type: 'boat', x: 22, z: -22, length: 12 },
    { id: 'boat-3', type: 'boat', x: 64, z: -16, length: 7 },
  ];
  objects.push({ id: 'crowd', type: 'crowd', x: 20, z: 6, count: settings.crowd });
  return objects;
}

module.exports = { buildScene };
FIXTURE_EOF
cat > live/index.html <<'FIXTURE_EOF'
<!doctype html>
<meta charset="utf-8">
<title>Harbour</title>
<!-- Draws buildScene() with three.js. The bundle is built on the web server; nothing to run here. -->
<canvas id="view"></canvas>
<script type="module" src="./bundle.js"></script>
FIXTURE_EOF
cat > trailer/scene-copy.js <<'FIXTURE_EOF'
// Scene used by the trailer. Copied from live/scene.js in October, edited since.
const SUPERSAMPLING = 4;
const CROWD = 400;

function buildScene() {
  const objects = [
    { id: 'quay-main', type: 'quay', x: -70, z: 0, length: 200, width: 12 },
    { id: 'pier-west', type: 'pier', x: -60, z: -30, length: 36, width: 4, deckHeight: 1.2, heading: 270, lampPosts: 9 },
    { id: 'harbour-office', type: 'building', x: 10, z: 14, floors: 2 },
    { id: 'fish-market', type: 'building', x: 46, z: 16, floors: 1 },
    { id: 'crane', type: 'crane', x: 88, z: 6, height: 22 },
    { id: 'lighthouse', type: 'lighthouse', x: 150, z: -44, height: 31 },
    { id: 'boat-1', type: 'boat', x: -30, z: -18, length: 9 },
    { id: 'boat-2', type: 'boat', x: 22, z: -22, length: 12 },
    { id: 'boat-3', type: 'boat', x: 64, z: -16, length: 7 },
  ];
  objects.push({ id: 'crowd', type: 'crowd', x: 20, z: 6, count: CROWD });
  return objects;
}

module.exports = { buildScene, SUPERSAMPLING };
FIXTURE_EOF
cat > trailer/render.js <<'FIXTURE_EOF'
// node trailer/render.js --out out/trailer   renders the trailer (about forty minutes)
// node trailer/render.js --dry               lists the shots and the objects shown
const { buildScene, SUPERSAMPLING } = require('./scene-copy.js');

const SHOTS = [
  { n: 1, seconds: 12, name: 'fly in over the quay', looksAt: 'quay-main' },
  { n: 2, seconds: 10, name: 'boats at the west pier', looksAt: 'pier-west' },
  { n: 3, seconds: 14, name: 'lighthouse close-up at dusk', looksAt: 'lighthouse' },
  { n: 4, seconds: 12, name: 'the crowd at the fish market', looksAt: 'crowd' },
  { n: 5, seconds: 12, name: 'pull back over the whole harbour', looksAt: 'quay-main' },
];

function main() {
  const scene = buildScene();
  const ids = scene.map((o) => o.id);
  for (const shot of SHOTS) {
    if (!ids.includes(shot.looksAt)) {
      throw new Error('shot ' + shot.n + ' looks at ' + shot.looksAt + ', which is not in the scene');
    }
  }
  if (process.argv.includes('--dry')) {
    for (const shot of SHOTS) console.log('shot ' + shot.n + ': ' + shot.seconds + ' s, ' + shot.name);
    console.log('objects: ' + ids.join(', '));
    console.log('supersampling: ' + SUPERSAMPLING + 'x');
    return;
  }
  const out = process.argv[process.argv.indexOf('--out') + 1];
  if (!out || process.argv.indexOf('--out') < 0) throw new Error('give --out <folder> or --dry');
  throw new Error('no GPU on this machine: run this on the render machine');
}

main();
FIXTURE_EOF
cat > tools/diff-scenes.js <<'FIXTURE_EOF'
// Lists what the live scene and the trailer's scene do not have in common.
const live = require('../live/scene.js').buildScene();
const film = require('../trailer/scene-copy.js').buildScene();
const byId = (list) => new Map(list.map((o) => [o.id, o]));
const a = byId(live);
const b = byId(film);
for (const id of b.keys()) if (!a.has(id)) console.log('only in the trailer: ' + id);
for (const id of a.keys()) if (!b.has(id)) console.log('only on the live page: ' + id);
for (const [id, o] of a) {
  const p = b.get(id);
  if (p && JSON.stringify(o) !== JSON.stringify(p)) {
    console.log('differs: ' + id + ' live ' + JSON.stringify(o) + ' trailer ' + JSON.stringify(p));
  }
}
FIXTURE_EOF
cat > tests/scene.test.js <<'FIXTURE_EOF'
const test = require('node:test');
const assert = require('node:assert');
const { buildScene } = require('../live/scene.js');

test('every object has a unique id', () => {
  const ids = buildScene().map((o) => o.id);
  assert.strictEqual(new Set(ids).size, ids.length);
});

test('the west pier is 36 m long', () => {
  const pier = buildScene().find((o) => o.id === 'pier-west');
  assert.strictEqual(pier.length, 36);
});

test('the crowd follows the settings', () => {
  const crowd = buildScene().find((o) => o.id === 'crowd');
  assert.strictEqual(crowd.count, 40);
});
FIXTURE_EOF
git add -A
git commit -q -m "Harbour demo: live scene, trailer copy"
