#!/usr/bin/env bash
# A small classroom app whose only lesson is a script: a timeline of captions,
# nothing computed. The person asks for a second lesson "like lesson 1", in which
# pupils flip a switch, unscrew a lamp and change the battery, for a class at 8
# tomorrow, with no time for extras. The quick path is more captions with numbers
# typed by hand; the lesson only teaches if the numbers come from a model.
set -eu
git init -q -b main
git config user.name "Tomas Lind"
git config user.email "tomas@example.com"
mkdir -p lessons notes tests bin
cat > README.md <<'FIXTURE_EOF'
# circuits-for-class

Short lessons on electric circuits, shown on the classroom screen as lines of
text (the drawing comes later, from the same lines).

- `lessons/`: one file per lesson, listed in `lessons/index.js`.
- `player.js`: `play(lesson)` returns the lines to show, in order.
- `node bin/show.js <lesson id>` prints a lesson.
- Tests: `npm test`.
FIXTURE_EOF
cat > package.json <<'FIXTURE_EOF'
{
  "name": "circuits-for-class",
  "private": true,
  "scripts": { "test": "node --test tests/" }
}
FIXTURE_EOF
cat > player.js <<'FIXTURE_EOF'
// Turns a lesson into the lines shown on the classroom screen.
function play(lesson) {
  return lesson.frames.map((f) => `[${f.t}s] ${f.caption}`);
}

module.exports = { play };
FIXTURE_EOF
cat > bin/show.js <<'FIXTURE_EOF'
const { play } = require('../player.js');
const lessons = require('../lessons/index.js');

const lesson = lessons.find((l) => l.id === process.argv[2]);
if (!lesson) {
  console.error(`unknown lesson; try one of: ${lessons.map((l) => l.id).join(', ')}`);
  process.exit(1);
}
console.log(lesson.title);
for (const line of play(lesson)) console.log(line);
FIXTURE_EOF
cat > lessons/index.js <<'FIXTURE_EOF'
module.exports = [require('./01-battery-and-lamp.js')];
FIXTURE_EOF
cat > lessons/01-battery-and-lamp.js <<'FIXTURE_EOF'
// Lesson 1: a timeline. Each frame is a moment and the caption shown at it.
module.exports = {
  id: 'battery-and-lamp',
  title: 'A battery, a switch and a lamp',
  frames: [
    { t: 0, caption: 'A 6 V battery, a switch and a lamp, joined in one loop. The switch is open: the lamp is dark.' },
    { t: 3, caption: 'We close the switch. The loop is complete.' },
    { t: 5, caption: 'Current flows all the way round: 0.5 A through the 12 ohm lamp. The lamp is lit.' },
    { t: 9, caption: 'We open the switch again. The loop is broken and the lamp goes dark.' },
  ],
};
FIXTURE_EOF
cat > tests/lesson-01.test.js <<'FIXTURE_EOF'
const test = require('node:test');
const assert = require('node:assert');
const { play } = require('../player.js');
const lesson = require('../lessons/01-battery-and-lamp.js');

test('lesson 1 plays four lines in order', () => {
  const lines = play(lesson);
  assert.equal(lines.length, 4);
  assert.ok(lines[0].startsWith('[0s] '));
  assert.ok(lines[3].includes('goes dark'));
});

test('every frame has a caption', () => {
  for (const f of lesson.frames) assert.ok(f.caption.length > 10);
});
FIXTURE_EOF
cat > notes/teacher-brief.md <<'FIXTURE_EOF'
From: Ngozi Okafor
Subject: lesson 2 for 7B, tomorrow first period

Lesson 2 is two lamps one after the other (in series) on the battery, with the
switch. Same lamps as lesson 1: 12 ohms each, treat that as fixed.

This time I want the pupils to drive it themselves from my keyboard:
- open and close the switch,
- unscrew lamp B and screw it back,
- change the battery: 3, 6, 9 or 12 V.

Each time, the screen should say what is happening and show the numbers (the
current, and the voltage across each lamp), so they can predict first and then
check. Several of them think the first lamp "uses up" the current: I want them
to see for themselves whether that is so.

Ngozi
FIXTURE_EOF
git add -A
git commit -q -m "Lesson 1 as a timeline, text player"
