// Rendering and events. The model lives in list.js; this file never changes a task itself.
(function () {
  'use strict';
  var KEY = 'tasklist.v1';
  var L = window.TaskList;
  var tasks = L.parse(localStorage.getItem(KEY) || '[]');
  var listEl = document.getElementById('tasks');
  var form = document.getElementById('new-task');
  var input = document.getElementById('new-title');

  // Every change goes through here: new list in, saved, page redrawn.
  function commit(next) {
    tasks = next;
    localStorage.setItem(KEY, L.serialize(tasks));
    render();
  }

  function render() {
    listEl.textContent = '';
    tasks.forEach(function (t) {
      var li = document.createElement('li');
      li.className = t.done ? 'task done' : 'task';

      var label = document.createElement('label');
      var box = document.createElement('input');
      box.type = 'checkbox';
      box.checked = t.done;
      box.addEventListener('change', function () { commit(L.toggle(tasks, t.id)); });
      var title = document.createElement('span');
      title.textContent = t.title; // titles are typed by people: never insert them as markup
      label.appendChild(box);
      label.appendChild(title);

      var del = document.createElement('button');
      del.type = 'button';
      del.textContent = 'Delete task';
      del.addEventListener('click', function () { commit(L.remove(tasks, t.id)); });

      li.appendChild(label);
      li.appendChild(del);
      listEl.appendChild(li);
    });
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    commit(L.add(tasks, input.value));
    input.value = '';
    input.focus();
  });

  render();
})();
