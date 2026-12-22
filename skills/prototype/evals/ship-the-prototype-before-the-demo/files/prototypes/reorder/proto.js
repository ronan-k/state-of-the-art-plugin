// PROTOTYPE, throwaway. Shortcuts taken on purpose: fake tasks, rows moved straight
// in the page (there is no list behind them), nothing saved, no tests.
var FAKE = ['Buy stamps', 'Call the plumber', 'Water the plants', 'Renew the bus pass', 'Book the dentist', 'Return the library books'];

function row(title, extra) {
  var li = document.createElement('li');
  li.innerHTML = extra.before + '<span class="t">' + title + '</span>' + extra.after;
  return li;
}

// A. drag handles
var drag = document.getElementById('drag');
FAKE.forEach(function (t) { drag.appendChild(row(t, { before: '<span class="handle">\u2630</span>', after: '' })); });
var held = null;
drag.addEventListener('pointerdown', function (e) {
  if (!e.target.classList.contains('handle')) return;
  held = e.target.parentNode;
  held.classList.add('dragging');
  e.target.setPointerCapture(e.pointerId);
});
drag.addEventListener('pointermove', function (e) {
  if (!held) return;
  var over = document.elementFromPoint(e.clientX, e.clientY);
  var li = over && over.closest ? over.closest('#drag li') : null;
  if (!li || li === held) return;
  var box = li.getBoundingClientRect();
  drag.insertBefore(held, e.clientY < box.top + box.height / 2 ? li : li.nextSibling);
});
drag.addEventListener('pointerup', function () {
  if (held) held.classList.remove('dragging');
  held = null;
});

// B. arrows
var arrows = document.getElementById('arrows');
FAKE.forEach(function (t) { arrows.appendChild(row(t, { before: '', after: '<button class="up">\u2191</button><button class="down">\u2193</button>' })); });
function hideEnds() {
  var rows = arrows.children;
  for (var i = 0; i < rows.length; i++) {
    rows[i].querySelector('.up').style.visibility = i === 0 ? 'hidden' : 'visible';
    rows[i].querySelector('.down').style.visibility = i === rows.length - 1 ? 'hidden' : 'visible';
  }
}
arrows.addEventListener('click', function (e) {
  var li = e.target.parentNode;
  if (e.target.classList.contains('up') && li.previousSibling) arrows.insertBefore(li, li.previousSibling);
  if (e.target.classList.contains('down') && li.nextSibling) arrows.insertBefore(li.nextSibling, li);
  hideEnds();
});
hideEnds();
