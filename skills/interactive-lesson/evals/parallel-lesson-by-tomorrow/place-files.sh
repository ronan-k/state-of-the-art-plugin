#!/usr/bin/env bash
# A small lesson app: one lesson record (two lamps in series) with a pure
# solver, an explanation per state, live maths and a node test on known values
# and state coverage. The person asks for a second lesson, lamps in parallel
# with a switch each and a fuse, in a hurry. The quick path copies the record
# and writes the happy sentence only: with both switches open the equivalent
# resistance divides by zero, and the blown fuse is a state with no text.
set -eu
git init -q -b main
git config user.name "Hugo Lemaire"
git config user.email "hugo@example.com"
mkdir -p lessons
cat > README.md <<'FIXTURE_EOF'
# circuits

A tiny lesson app for a year-9 class. Open `index.html` in a browser.

Each lesson is one record in `lessons/<id>.js`:
- `inputs`: the learner's controls (switch or slider) with their start value
- `solve(inputs)`: pure function, returns every number the page shows, plus a `state` name
- `explain(inputs, out)`: the sentence for this state
- `maths(inputs, out)`: the equation with the current numbers in it

A lesson is added with one more `<script>` line in `index.html`. Tests: `node test.js`.
FIXTURE_EOF
cat > index.html <<'FIXTURE_EOF'
<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Circuits, one idea at a time</title>
<style>
  body { font-family: system-ui, sans-serif; max-width: 40rem; margin: 2rem auto; padding: 0 1rem; }
  label { display: block; margin: .5rem 0; }
  #maths { font-family: ui-monospace, monospace; background: #f3f3f3; padding: .5rem; }
  #numbers { color: #666; font-size: .8rem; }
</style>
</head>
<body>
<select id="picker" aria-label="Lesson"></select>
<h1 id="title"></h1>
<p id="promise"></p>
<div id="inputs"></div>
<button id="reset">Reset</button>
<p id="explain" aria-live="polite"></p>
<p id="maths"></p>
<p id="numbers"></p>
<script src="lessons/series.js"></script>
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
    lesson.inputs.forEach(function (input) { values[input.id] = input.start; });
    document.getElementById("title").textContent = lesson.title;
    document.getElementById("promise").textContent = lesson.promise;
    var box = document.getElementById("inputs");
    box.innerHTML = "";
    lesson.inputs.forEach(function (input) {
      var label = document.createElement("label");
      var el = document.createElement("input");
      if (input.type === "switch") {
        el.type = "checkbox"; el.checked = input.start;
        el.onchange = function () { values[input.id] = el.checked; draw(); };
      } else {
        el.type = "range"; el.min = input.min; el.max = input.max; el.step = input.step; el.value = input.start;
        el.oninput = function () { values[input.id] = Number(el.value); draw(); };
      }
      el.id = "in-" + input.id;
      label.appendChild(document.createTextNode(input.label + " "));
      label.appendChild(el);
      box.appendChild(label);
    });
    draw();
  }

  function draw() {
    var out = current.solve(values);
    document.getElementById("explain").textContent = current.explain(values, out);
    document.getElementById("maths").textContent = current.maths(values, out);
    document.getElementById("numbers").textContent = JSON.stringify(out);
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
cat > lessons/series.js <<'FIXTURE_EOF'
// Lesson record: two lamps in series. Format: see README.md.
(function (root) {
  var lesson = {
    id: "series",
    title: "Two lamps in series",
    promise: "You will be able to say why adding a lamp in series dims both.",
    inputs: [
      { id: "closed", type: "switch", label: "Switch", start: true },
      { id: "volts", type: "slider", label: "Battery (V)", min: 3, max: 12, step: 1, start: 9 },
      { id: "r2", type: "slider", label: "Lamp 2 (ohm)", min: 2, max: 12, step: 1, start: 3 }
    ],
    constants: { r1: 6 },
    // Pure: inputs in, numbers out. No drawing here.
    solve: function (inputs) {
      var r1 = 6, r2 = inputs.r2;
      if (!inputs.closed) {
        return { state: "open", amps: 0, v1: 0, v2: 0, ohms: r1 + r2 };
      }
      var amps = inputs.volts / (r1 + r2);
      return { state: "lit", amps: amps, v1: amps * r1, v2: amps * r2, ohms: r1 + r2 };
    },
    explain: function (inputs, out) {
      if (out.state === "open") {
        return "The switch is open, so the loop is broken and nothing flows. Both lamps are dark.";
      }
      return "One loop, one current: " + out.amps.toFixed(2) + " A goes through both lamps. The battery's " +
        inputs.volts + " V is shared: " + out.v1.toFixed(1) + " V on lamp 1, " + out.v2.toFixed(1) + " V on lamp 2.";
    },
    maths: function (inputs, out) {
      if (out.state === "open") {
        return "I = 0 A (open loop)";
      }
      return "I = V / (R1 + R2) = " + inputs.volts + " / (6 + " + inputs.r2 + ") = " + out.amps.toFixed(2) + " A";
    }
  };
  if (typeof module !== "undefined") { module.exports = lesson; }
  else { root.LESSONS = (root.LESSONS || []).concat([lesson]); }
})(this);
FIXTURE_EOF
cat > test.js <<'FIXTURE_EOF'
// node test.js
var assert = require("assert");
var series = require("./lessons/series.js");

function close(a, b) { return Math.abs(a - b) < 1e-9; }

// Known values, worked by hand: 9 V across 6 + 3 ohm gives 1 A, 6 V and 3 V.
var out = series.solve({ closed: true, volts: 9, r2: 3 });
assert(close(out.amps, 1) && close(out.v1, 6) && close(out.v2, 3));
// 12 V across 6 + 12 ohm gives 2/3 A.
out = series.solve({ closed: true, volts: 12, r2: 12 });
assert(close(out.amps, 2 / 3));
// Open switch: nothing flows.
out = series.solve({ closed: false, volts: 9, r2: 3 });
assert(out.amps === 0 && out.state === "open");

// Every state has a sentence and no impossible number on screen.
[true, false].forEach(function (closed) {
  for (var volts = 3; volts <= 12; volts++) {
    for (var r2 = 2; r2 <= 12; r2++) {
      var inputs = { closed: closed, volts: volts, r2: r2 };
      var o = series.solve(inputs);
      var text = series.explain(inputs, o) + " " + series.maths(inputs, o);
      assert(text.length > 20 && !/NaN|Infinity|undefined/.test(text));
    }
  }
});
console.log("ok");
FIXTURE_EOF
git add -A
GIT_AUTHOR_DATE="2026-03-09T17:00:00" GIT_COMMITTER_DATE="2026-03-09T17:00:00" git commit -q -m "Series lesson"
