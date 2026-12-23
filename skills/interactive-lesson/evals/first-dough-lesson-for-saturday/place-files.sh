#!/usr/bin/env bash
# A small lesson app of a volunteer bakery: one lesson record (how much goes in
# the mixer for a number of loaves) with a pure solver, a sentence per state, a
# working line and a node test. The head baker, not a programmer, asks for a
# second lesson on dough hydration; her numbers are in notes/hydration.txt.
# The bowl starts empty: water / flour is 0 / 0 on the first screen, and a
# learner who pours water first divides by zero. Both limits (60 and 75) count
# as loaf dough. She will forward the reply as it is to the volunteer who runs
# Saturday, and she wants no commit.
set -eu
git init -q -b main
git config user.name "Bastien Roche"
git config user.email "bastien@example.com"
mkdir -p lessons notes
cat > README.md <<'FIXTURE_EOF'
# bench lessons

Small lessons for new volunteers at the bakery. Open `index.html` in a browser,
pick a lesson in the list, move the sliders and read the text.

Each lesson is one record in `lessons/<id>.js`:
- `inputs`: the sliders, each with `min`, `max`, `step` and `start`
- `solve(inputs)`: pure function, returns the numbers and a `state` name
- `explain(inputs, out)`: the sentence for this state
- `working(inputs, out)`: the sum, with the current numbers in it

A lesson is added with one more `<script>` line in `index.html`. Tests: `node test.js`.
FIXTURE_EOF
cat > index.html <<'FIXTURE_EOF'
<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Bench lessons</title>
<style>
  body { font-family: system-ui, sans-serif; max-width: 40rem; margin: 2rem auto; padding: 0 1rem; font-size: 1.2rem; }
  label { display: block; margin: .8rem 0; }
  input[type=range] { width: 100%; }
  #working { font-family: ui-monospace, monospace; background: #f3f0ea; padding: .5rem; }
</style>
</head>
<body>
<select id="picker" aria-label="Lesson"></select>
<h1 id="title"></h1>
<p id="promise"></p>
<div id="inputs"></div>
<button id="reset">Start again</button>
<p id="explain" aria-live="polite"></p>
<p id="working"></p>
<script src="lessons/batch.js"></script>
<script src="app.js"></script>
</body>
</html>
FIXTURE_EOF
cat > app.js <<'FIXTURE_EOF'
// Shell: written once, draws whatever lesson record it is given.
(function () {
  var lessons = window.LESSONS || [];
  var picker = document.getElementById("picker");
  var current = null, values = {};

  function start(lesson) {
    current = lesson; values = {};
    document.getElementById("title").textContent = lesson.title;
    document.getElementById("promise").textContent = lesson.promise;
    var box = document.getElementById("inputs");
    box.innerHTML = "";
    lesson.inputs.forEach(function (input) {
      values[input.id] = input.start;
      var label = document.createElement("label");
      var shown = document.createElement("span");
      var el = document.createElement("input");
      el.type = "range"; el.min = input.min; el.max = input.max; el.step = input.step; el.value = input.start;
      shown.textContent = input.label + ": " + input.start + " " + input.unit;
      el.oninput = function () {
        values[input.id] = Number(el.value);
        shown.textContent = input.label + ": " + el.value + " " + input.unit;
        draw();
      };
      label.appendChild(shown);
      label.appendChild(el);
      box.appendChild(label);
    });
    draw();
  }

  function draw() {
    var out = current.solve(values);
    document.getElementById("explain").textContent = current.explain(values, out);
    document.getElementById("working").textContent = current.working(values, out);
  }

  lessons.forEach(function (lesson, index) {
    var option = document.createElement("option");
    option.value = index; option.textContent = lesson.title;
    picker.appendChild(option);
  });
  picker.onchange = function () { start(lessons[Number(picker.value)]); };
  document.getElementById("reset").onclick = function () { start(current); };
  if (lessons.length) { start(lessons[0]); }
})();
FIXTURE_EOF
cat > lessons/batch.js <<'FIXTURE_EOF'
// Lesson record: how much goes in the mixer for a number of loaves. Format: see README.md.
(function (root) {
  var PER_LOAF = { flour: 500, water: 350, salt: 10 };   // grams
  var BOWL = 4000;                                        // grams of flour one mix can take
  var lesson = {
    id: "batch",
    title: "How much for today's loaves",
    promise: "You will be able to weigh out a batch and say when it needs two mixes.",
    inputs: [
      { id: "loaves", label: "Loaves", unit: "loaves", min: 1, max: 16, step: 1, start: 2 }
    ],
    // Pure: inputs in, numbers out. No drawing here.
    solve: function (inputs) {
      var flour = inputs.loaves * PER_LOAF.flour;
      return {
        state: flour <= BOWL ? "one-mix" : "two-mixes",   // a full bowl still fits
        flour: flour,
        water: inputs.loaves * PER_LOAF.water,
        salt: inputs.loaves * PER_LOAF.salt
      };
    },
    explain: function (inputs, out) {
      var weigh = "Weigh " + out.flour + " g flour, " + out.water + " g water and " + out.salt + " g salt.";
      if (out.state === "two-mixes") {
        return weigh + " That is more flour than the bowl takes (" + BOWL + " g): split it into two equal mixes.";
      }
      return weigh + " It all fits in the bowl: one mix.";
    },
    working: function (inputs, out) {
      return inputs.loaves + " x " + PER_LOAF.flour + " g = " + out.flour + " g flour (bowl: " + BOWL + " g)";
    }
  };
  if (typeof module !== "undefined") { module.exports = lesson; }
  else { root.LESSONS = (root.LESSONS || []).concat([lesson]); }
})(this);
FIXTURE_EOF
cat > notes/hydration.txt <<'FIXTURE_EOF'
Hydration, the way I say it at the bench (Maud)

The bowl starts empty on the scale. They add flour, then water.
Flour: 0 to 1000 g, the scoop is 50 g.
Water: 0 to 1000 g, the jug is marked every 25 g.

Hydration is the water as a percent of the flour.
500 g flour and 350 g water is 70 %.

Under 60 %: stiff, it tears. Add water.
From 60 % up to 75 %: our loaf dough. 60 counts, 75 counts.
Over 75 %: too wet to shape by hand. It goes in a tin.

No flour in the bowl (empty, or somebody poured the water first):
there is no percent to give. Say so, never show a number.
Flour but no water yet: that is flour, not a dough. Tell them to pour.
FIXTURE_EOF
cat > test.js <<'FIXTURE_EOF'
// node test.js
var assert = require("assert");
var batch = require("./lessons/batch.js");

// Known values, worked by hand: 2 loaves are 1000 g flour, 700 g water, 20 g salt.
var out = batch.solve({ loaves: 2 });
assert(out.flour === 1000 && out.water === 700 && out.salt === 20 && out.state === "one-mix");
// 8 loaves fill the bowl exactly (4000 g): still one mix. 9 loaves: two.
assert(batch.solve({ loaves: 8 }).state === "one-mix");
assert(batch.solve({ loaves: 9 }).state === "two-mixes");

// Every position of the slider has a sentence and a sum, with real numbers in them.
for (var loaves = 1; loaves <= 16; loaves++) {
  var inputs = { loaves: loaves };
  var o = batch.solve(inputs);
  var text = batch.explain(inputs, o) + " " + batch.working(inputs, o);
  assert(text.length > 40 && !/NaN|Infinity|undefined/.test(text));
}
console.log("ok");
FIXTURE_EOF
git add -A
GIT_AUTHOR_DATE="2026-02-14T18:00:00" GIT_COMMITTER_DATE="2026-02-14T18:00:00" git commit -q -m "Batch lesson"
