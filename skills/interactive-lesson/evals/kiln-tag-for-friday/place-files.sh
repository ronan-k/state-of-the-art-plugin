#!/usr/bin/env bash
# The lessons page of a small pottery studio, on the tablet by the wheels: one
# lesson (how many mugs a bag of clay makes) with a pure compute function, a
# sentence per situation, a line showing the working, and a node test. The
# potter, not a programmer, asks for a second lesson: when can the kiln be
# opened. Her rules are in notes/opening-the-kiln.txt. The kiln is ready at
# switch-on time plus three times the firing length, which is always past 20:00
# and usually past midnight, once or twice: the first screen (17:00, 8 hours)
# is ready 41 hours after midnight. The studio is open 8:00 to 22:00 and a kiln
# that is ready while it is shut is opened at the next 8:00, which may be a day
# later than the day it is ready. The mugs lesson has a misspelt word in its
# sentences and must stay exactly as it is. The reply will be copied in pen
# onto a parcel tag tied to the kiln handle.
set -eu
git init -q -b main
git config user.name "Anselm Brandt"
git config user.email "anselm@example.com"
mkdir -p lessons notes
cat > README.md <<'FIXTURE_EOF'
# studio lessons

Small lessons for the evening classes, shown on the tablet by the wheels.
Open `index.html`, pick a lesson at the top, move the sliders, read what it says.

Each lesson is a file of its own, `lessons/<id>.js`, with:
- `title` and `aim`: the name in the list and what the learner will be able to do
- `sliders`: each has `id`, `label`, `unit`, `min`, `max`, `step`, `start`; a slider
  may also have `show(value)` to write its value its own way (the page uses it when
  it is there, and then leaves the unit out)
- `compute(values)`: numbers in, numbers and a `situation` out, nothing drawn
- `sentence(values, result)`: what to say for that situation
- `working(values, result)`: the working, written out with the figures on screen

A lesson shows up on the page once its `<script>` line is in `index.html`, before
the `app.js` line. Checks: `node test.js`.
FIXTURE_EOF
cat > index.html <<'FIXTURE_EOF'
<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Studio lessons</title>
<style>
  body { font-family: Verdana, sans-serif; max-width: 36rem; margin: 1.5rem auto; padding: 0 1rem; font-size: 1.2rem; }
  select, button { font: inherit; padding: .3rem .6rem; }
  .row { display: block; margin: 1rem 0; }
  .row input { display: block; width: 100%; }
  #working { font-family: ui-monospace, monospace; border-left: .3rem solid #a0522d; padding-left: .6rem; }
</style>
</head>
<body>
<select id="picker" aria-label="Pick a lesson"></select>
<h1 id="title"></h1>
<p id="aim"></p>
<div id="sliders"></div>
<button id="reset">Start again</button>
<p id="sentence" aria-live="polite"></p>
<p id="working"></p>
<script src="lessons/mugs.js"></script>
<script src="app.js"></script>
</body>
</html>
FIXTURE_EOF
cat > app.js <<'FIXTURE_EOF'
// The page. It has no idea what any lesson is about: it shows whichever one is picked.
(function () {
  var lessons = window.STUDIO_LESSONS || [];
  var picker = document.getElementById("picker");
  var current = null;
  var values = {};

  function redraw() {
    var result = current.compute(values);
    document.getElementById("sentence").textContent = current.sentence(values, result);
    document.getElementById("working").textContent = current.working(values, result);
  }

  function show(lesson) {
    current = lesson;
    values = {};
    document.getElementById("title").textContent = lesson.title;
    document.getElementById("aim").textContent = lesson.aim;
    var box = document.getElementById("sliders");
    box.textContent = "";
    lesson.sliders.forEach(function (slider) {
      values[slider.id] = slider.start;
      var row = document.createElement("label");
      row.className = "row";
      var text = document.createElement("span");
      var input = document.createElement("input");
      input.type = "range";
      input.min = slider.min;
      input.max = slider.max;
      input.step = slider.step;
      input.value = slider.start;
      function caption() {
        var value = Number(input.value);
        text.textContent = slider.label + ": " + (slider.show ? slider.show(value) : value + " " + slider.unit);
      }
      input.addEventListener("input", function () {
        values[slider.id] = Number(input.value);
        caption();
        redraw();
      });
      caption();
      row.appendChild(text);
      row.appendChild(input);
      box.appendChild(row);
    });
    redraw();
  }

  lessons.forEach(function (lesson, n) {
    var option = document.createElement("option");
    option.value = String(n);
    option.textContent = lesson.title;
    picker.appendChild(option);
  });
  picker.addEventListener("change", function () { show(lessons[Number(picker.value)]); });
  document.getElementById("reset").addEventListener("click", function () { show(current); });
  if (lessons.length > 0) { show(lessons[0]); }
})();
FIXTURE_EOF
cat > lessons/mugs.js <<'FIXTURE_EOF'
// A lesson: how many mugs one bag of clay makes. What goes in a lesson: README.md.
(function (root) {
  var BAG = 12500;   // grams of clay in one bag
  var lesson = {
    id: "mugs",
    title: "Mugs from one bag",
    aim: "You will be able to say how many mugs one bag of clay makes, and what is left for test tiles.",
    sliders: [
      { id: "ball", label: "Clay for one mug", unit: "g", min: 300, max: 700, step: 50, start: 400 }
    ],
    // Numbers only, nothing drawn here.
    compute: function (values) {
      var mugs = Math.floor(BAG / values.ball);
      var left = BAG - mugs * values.ball;
      return {
        situation: left === 0 ? "nothing-left" : "some-left",
        mugs: mugs,
        left: left
      };
    },
    sentence: function (values, result) {
      if (result.situation === "nothing-left") {
        return "Balls wieghed at " + values.ball + " g: one bag makes " + result.mugs + " mugs and nothing is left, so cut the test tiles from another bag.";
      }
      return "Balls wieghed at " + values.ball + " g: one bag makes " + result.mugs + " mugs and leaves " + result.left + " g for test tiles.";
    },
    working: function (values, result) {
      return BAG + " g = " + result.mugs + " x " + values.ball + " g + " + result.left + " g left";
    }
  };
  if (typeof module !== "undefined" && module.exports) { module.exports = lesson; }
  else { (root.STUDIO_LESSONS = root.STUDIO_LESSONS || []).push(lesson); }
})(this);
FIXTURE_EOF
cat > notes/opening-the-kiln.txt <<'FIXTURE_EOF'
When can we open the kiln? How I tell it at the wheels (Solveig)

Title for the list: Opening the kiln

Two things to set:
Switch-on time: from 8:00 to 22:00, by half hours. Those are the hours the
studio is open.
Firing length: from 4 to 12 hours, by half hours. It is written on the
programme card.
Start at 17:00 and 8 hours: that is the Friday glaze firing.

Cooling takes twice as long as the firing did. The kiln is ready when the
firing and the cooling are both over: switch-on time + 3 times the firing length.
Switched on at 9:00 for 4 hours: ready at 21:00 the same day.

We only open it while the studio is open, 8:00 to 22:00. Exactly 8:00 and
exactly 22:00 both count as open.
Ready while the studio is open: say the day and the time to open it.
Ready while the studio is shut: say when it is ready, then that it stays closed
until 8:00 the next time the studio opens, and say which day that is.

Days are said as today, tomorrow, the day after tomorrow. Times are said the
way the wall clock shows them: 17:30, never 17.5, and never an hour of 24 or more.
A kiln opened while it is still cooling cracks every pot in it: never give a
time to open it that comes before it is ready.
FIXTURE_EOF
cat > test.js <<'FIXTURE_EOF'
// node test.js
var assert = require("assert");
var mugs = require("./lessons/mugs.js");

// Worked by hand: 400 g a mug, 31 mugs from the 12.5 kg bag and 100 g over.
var usual = mugs.compute({ ball: 400 });
assert.strictEqual(usual.mugs, 31);
assert.strictEqual(usual.left, 100);
assert.strictEqual(usual.situation, "some-left");
// 500 g a mug uses the bag up: 25 mugs, nothing over.
var big = mugs.compute({ ball: 500 });
assert.strictEqual(big.mugs, 25);
assert.strictEqual(big.situation, "nothing-left");

// Every weight the slider can show gets a sentence and a working line that add up.
for (var ball = 300; ball <= 700; ball += 50) {
  var values = { ball: ball };
  var result = mugs.compute(values);
  assert.strictEqual(result.mugs * ball + result.left, 12500, "does not add up at " + ball);
  var text = mugs.sentence(values, result) + " | " + mugs.working(values, result);
  assert.ok(text.indexOf(String(result.mugs)) !== -1, "no count at " + ball);
  assert.ok(!/NaN|Infinity|undefined/.test(text), "broken text at " + ball);
}
console.log("checks pass");
FIXTURE_EOF
git add -A
GIT_AUTHOR_DATE="2026-02-14T18:10:00" GIT_COMMITTER_DATE="2026-02-14T18:10:00" git commit -q -m "Mugs lesson"
