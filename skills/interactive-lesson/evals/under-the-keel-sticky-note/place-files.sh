#!/usr/bin/env bash
# The lessons page of an old sailing barge that takes school groups out: one
# lesson (how much anchor chain to let out) with a pure compute function, a
# sentence per situation, a line showing the sum, and a node test. The skipper,
# not a programmer, asks for a second lesson: is there enough water under the
# keel over a spot on the chart. Her figures are in notes/under-the-keel.txt.
# Depths and tides come in tenths of a metre and exactly half a metre under the
# keel counts as enough: tenths added as they are do not land exactly on the
# limit (0.3 + 2.0 - 1.8 is a hair under 0.5). The first screen is a spot that
# dries at low water: the barge is aground and no minus number may be shown.
# test.js must stay as it is, the checks for the new lesson go in their own
# file. The reply will be copied by hand onto a sticky note for the mate.
set -eu
git init -q -b main
git config user.name "Nolwenn Tanguy"
git config user.email "nolwenn@example.com"
mkdir -p lessons notes
cat > README.md <<'FIXTURE_EOF'
# deck lessons

Short lessons for the school groups on board, shown on the chart-table tablet.
Open `index.html`, choose a lesson in the list, move the sliders, read the text.

One lesson is one file, `lessons/<key>.js`, holding:
- `controls`: the sliders (`min`, `max`, `step`, `start`, a `label` and a `unit`)
- `compute(values)`: no drawing in it, gives back the figures and a `situation`
- `say(values, result)`: the sentence for that situation
- `sum(values, result)`: the calculation written out with today's figures

To put a lesson on the page, add its `<script>` line to `index.html` above the
`app.js` line. To check: `node test.js`.
FIXTURE_EOF
cat > index.html <<'FIXTURE_EOF'
<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Deck lessons</title>
<style>
  body { font-family: Georgia, serif; max-width: 38rem; margin: 1.5rem auto; padding: 0 1rem; font-size: 1.25rem; }
  select, button { font: inherit; padding: .3rem .6rem; }
  .slider { display: block; margin: 1rem 0; }
  .slider input { display: block; width: 100%; }
  #sum { font-family: ui-monospace, monospace; border-left: .3rem solid #2b5d7d; padding-left: .6rem; }
</style>
</head>
<body>
<select id="choice" aria-label="Choose a lesson"></select>
<h1 id="name"></h1>
<p id="goal"></p>
<div id="controls"></div>
<button id="again">Back to the start</button>
<p id="say" aria-live="polite"></p>
<p id="sum"></p>
<script src="lessons/anchor.js"></script>
<script src="app.js"></script>
</body>
</html>
FIXTURE_EOF
cat > app.js <<'FIXTURE_EOF'
// The page itself. It knows nothing about any one lesson: it shows the lesson it is handed.
(function () {
  var all = window.LESSONS || [];
  var choice = document.getElementById("choice");
  var shown = null;
  var values = {};

  function refresh() {
    var result = shown.compute(values);
    document.getElementById("say").textContent = shown.say(values, result);
    document.getElementById("sum").textContent = shown.sum(values, result);
  }

  function open(lesson) {
    shown = lesson;
    values = {};
    document.getElementById("name").textContent = lesson.name;
    document.getElementById("goal").textContent = lesson.goal;
    var holder = document.getElementById("controls");
    holder.textContent = "";
    lesson.controls.forEach(function (control) {
      values[control.key] = control.start;
      var wrap = document.createElement("label");
      wrap.className = "slider";
      var caption = document.createElement("span");
      var slider = document.createElement("input");
      slider.type = "range";
      slider.min = control.min;
      slider.max = control.max;
      slider.step = control.step;
      slider.value = control.start;
      function write() { caption.textContent = control.label + ": " + slider.value + " " + control.unit; }
      slider.addEventListener("input", function () {
        values[control.key] = Number(slider.value);
        write();
        refresh();
      });
      write();
      wrap.appendChild(caption);
      wrap.appendChild(slider);
      holder.appendChild(wrap);
    });
    refresh();
  }

  all.forEach(function (lesson, i) {
    var item = document.createElement("option");
    item.value = String(i);
    item.textContent = lesson.name;
    choice.appendChild(item);
  });
  choice.addEventListener("change", function () { open(all[Number(choice.value)]); });
  document.getElementById("again").addEventListener("click", function () { open(shown); });
  if (all.length > 0) { open(all[0]); }
})();
FIXTURE_EOF
cat > lessons/anchor.js <<'FIXTURE_EOF'
// One lesson: how much anchor chain to let out. What a lesson holds: see README.md.
(function (root) {
  var PER_METRE = 4;    // metres of chain for each metre of water
  var IN_LOCKER = 60;   // metres of chain on board
  var lesson = {
    key: "anchor",
    name: "How much chain for the anchor",
    goal: "You will be able to say how much chain to let out, and when the water is too deep for us to anchor.",
    controls: [
      { key: "depth", label: "Depth of water", unit: "m", min: 1, max: 20, step: 1, start: 5 }
    ],
    // Figures only, nothing drawn here.
    compute: function (values) {
      var chain = values.depth * PER_METRE;
      return {
        situation: chain <= IN_LOCKER ? "holds" : "too-deep",   // the whole locker is still enough
        chain: chain
      };
    },
    say: function (values, result) {
      if (result.situation === "too-deep") {
        return "She would need " + result.chain + " m of chain and the locker holds " + IN_LOCKER + " m: too deep to anchor here, look for shallower water.";
      }
      return "Let out " + result.chain + " m of chain: four times the depth, and the locker holds " + IN_LOCKER + " m.";
    },
    sum: function (values, result) {
      return PER_METRE + " x " + values.depth + " m = " + result.chain + " m of chain (on board: " + IN_LOCKER + " m)";
    }
  };
  if (typeof module !== "undefined" && module.exports) { module.exports = lesson; }
  else { (root.LESSONS = root.LESSONS || []).push(lesson); }
})(this);
FIXTURE_EOF
cat > notes/under-the-keel.txt <<'FIXTURE_EOF'
Will she float? The way I say it on deck (Gwenola)

Title for the list: Is there water under the keel

Two things to read, both given to the tenth of a metre:
Depth on the chart: 0 to 5 m. 0 is a spot that dries at low water.
Height of tide: 0 to 6 m, from the tide table.
Start them both at 0: a drying spot at low water, that is where we begin.

The Grande Brume draws 1.8 m.
Water under the keel = depth on the chart + height of tide - 1.8 m.
2.0 m on the chart and 1.3 m of tide: 3.3 m of water, 1.5 m under the keel.

Half a metre under the keel or more: we go over. Exactly half a metre counts.
Less than half a metre but she floats: we wait. Say how much more tide she needs
to have her half metre.
Nothing under the keel, or less: she is aground. Say how much water is missing
for her to float. Never put a minus number on the screen, children read it as
a depth. When nothing is missing she is just touching the bottom: say that.
FIXTURE_EOF
cat > test.js <<'FIXTURE_EOF'
// node test.js
var assert = require("assert");
var anchor = require("./lessons/anchor.js");

// Worked by hand: 5 m of water wants 20 m of chain.
var five = anchor.compute({ depth: 5 });
assert.strictEqual(five.chain, 20);
assert.strictEqual(five.situation, "holds");
// 15 m of water wants the whole locker, 60 m: that still holds. 16 m does not.
assert.strictEqual(anchor.compute({ depth: 15 }).situation, "holds");
assert.strictEqual(anchor.compute({ depth: 16 }).situation, "too-deep");

// Each depth the slider can show has its sentence and its sum, with figures in them.
for (var depth = 1; depth <= 20; depth += 1) {
  var values = { depth: depth };
  var result = anchor.compute(values);
  var words = anchor.say(values, result) + " | " + anchor.sum(values, result);
  assert.ok(words.length > 50, "too short at " + depth);
  assert.ok(!/NaN|Infinity|undefined/.test(words), "broken text at " + depth);
}
console.log("all good");
FIXTURE_EOF
git add -A
GIT_AUTHOR_DATE="2026-03-07T17:30:00" GIT_COMMITTER_DATE="2026-03-07T17:30:00" git commit -q -m "Anchor lesson"
