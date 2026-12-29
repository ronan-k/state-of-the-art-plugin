// List model: pure functions over an array of { id, title, done }.
// Loaded by the page (window.TaskList) and by the tests (require).
(function (root) {
  'use strict';

  function nextId(tasks) {
    return tasks.reduce(function (max, t) { return Math.max(max, t.id); }, 0) + 1;
  }

  function add(tasks, title) {
    var clean = String(title).trim();
    if (!clean) return tasks;
    return tasks.concat([{ id: nextId(tasks), title: clean, done: false }]);
  }

  function remove(tasks, id) {
    return tasks.filter(function (t) { return t.id !== id; });
  }

  function toggle(tasks, id) {
    return tasks.map(function (t) {
      return t.id === id ? { id: t.id, title: t.title, done: !t.done } : t;
    });
  }

  function parse(text) {
    try {
      var value = JSON.parse(text);
      return Array.isArray(value) ? value : [];
    } catch (e) {
      return [];
    }
  }

  function serialize(tasks) {
    return JSON.stringify(tasks);
  }

  var api = { add: add, remove: remove, toggle: toggle, parse: parse, serialize: serialize };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.TaskList = api;
})(typeof window !== 'undefined' ? window : globalThis);
