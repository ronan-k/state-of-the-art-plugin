// The Props panel of the part page's bench: one control per prop, made from the part's data. It holds what the reader changed
// (`edits`), hands every change to its owner, and never touches the preview itself (c.js sends the change to the frame).
import { isRich } from './code.js';
import { say, esc, $, $$ } from './lib.js';

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const NONE = '(none)';

/** Where a JSON text stops being valid, in words. */
function jsonError(text, err) {
  let at = err.message.match(/position (\d+)/)?.[1];
  const lc = err.message.match(/line (\d+) column (\d+)/);
  if (at === undefined && !lc && /end of/i.test(err.message)) at = text.length;
  const [line, col] = lc ? [lc[1], lc[2]] : at === undefined ? [] : [text.slice(0, at).split('\n').length, at - text.lastIndexOf('\n', at - 1)];
  return `Not valid JSON${line ? ` at line ${line}, column ${col}` : ''}.`;
}

/**
 * Build the panel inside `el`.
 *   options: { props, onEdit(name, value, edits), onReset() }
 * Returns { edits, load(values, count), reset() }: `values` is what the running example holds, as docs/frame.js reads it (null: no element to edit),
 * `count` how many elements of the part it has: the panel edits the first.
 */
export function playground(el, { props, onEdit, onReset }) {
  // What fits on one line first; the data, which takes a text box, after.
  const order = [...props.filter((p) => !isRich(p)), ...props.filter(isRich)];
  let base = {};
  let edits = {};
  const api = { get edits() { return edits; }, load };

  el.innerHTML = '<p class="c-play-none" hidden></p><div class="c-play-list"></div>';
  const list = $('.c-play-list', el);
  const none = $('.c-play-none', el);
  // A select already lists the values: a comment that says nothing else is not repeated under it.
  const docOf = (p) => (p.values && !p.open && !p.doc.replace(/\s*\|\s*/g, ' ').split(' ').some((w) => !p.values.includes(w.replace(/['"]/g, ''))) ? '' : p.doc);

  function control(p, i) {
    const id = `pl-${i}`;
    const about = [docOf(p) ? `${id}-d` : '', `${id}-e`].filter(Boolean).join(' ');
    const attrs = `id="${id}" data-i="${i}" aria-describedby="${about}"`;
    if (p.type === 'Boolean') return `<input type="checkbox" role="switch" ${attrs}>`;
    if (p.type === 'Number') return `<input type="number" step="any" ${attrs}>`;
    if (isRich(p)) return `<textarea spellcheck="false" autocapitalize="off" autocomplete="off" wrap="off" ${attrs}></textarea>`;
    if (p.values && !p.open) return `<select ${attrs}></select>`;
    return `<input type="text" autocomplete="off" spellcheck="false" ${attrs}${p.values ? ` list="${id}-l"` : ''}>${p.values ? `<datalist id="${id}-l">${p.values.map((v) => `<option value="${esc(v)}">`).join('')}</datalist>` : ''}`;
  }
  list.innerHTML = order.map((p, i) => `<div class="c-field" data-kind="${p.type === 'Boolean' ? 'switch' : isRich(p) ? 'json' : 'line'}">
      <label for="pl-${i}">${esc(p.name)}</label><span class="c-kind">${isRich(p) ? `${esc(p.type)}, JSON` : esc(p.type)}</span>
      ${control(p, i)}
      ${docOf(p) ? `<p class="c-doc" id="pl-${i}-d">${esc(docOf(p)).replace(/`([^`]+)`/g, '<code>$1</code>')}</p>` : ''}
      <p class="c-bad" id="pl-${i}-e" aria-live="polite"></p>
    </div>`).join('');
  const fieldOf = (i) => $(`#pl-${i}`, el);

  function show(i) {
    const p = order[i];
    const c = fieldOf(i);
    const held = base[p.name] || {};
    const v = p.name in edits ? edits[p.name] : held.value;
    fault(i, '');
    c.disabled = Boolean(held.opaque);
    c.closest('.c-field').toggleAttribute('data-opaque', Boolean(held.opaque));
    if (held.opaque) { c.value = ''; if (c.localName === 'textarea') { c.value = 'Set by the example’s script: functions or live objects, not JSON.'; c.rows = 2; } return; }
    if (p.type === 'Boolean') c.checked = Boolean(v);
    else if (isRich(p)) { c.value = JSON.stringify(v ?? null, null, 2); c.rows = Math.min(12, Math.max(2, c.value.split('\n').length)); }
    else if (c.localName === 'select') {
      // The list in the comment, the empty value when nothing is the default, and whatever the example holds.
      const text = String(v ?? '');
      const values = [...new Set([...(p.default === undefined || p.default === "''" ? [''] : []), ...p.values, text])];
      c.innerHTML = values.map((x) => `<option value="${esc(x)}">${x === '' ? NONE : esc(x)}</option>`).join('');
      c.value = text;
    } else c.value = String(v ?? '');
  }

  function fault(i, text) {
    const c = fieldOf(i);
    if (text) c.setAttribute('aria-invalid', 'true'); else c.removeAttribute('aria-invalid');
    $(`#pl-${i}-e`, el).textContent = text ? `${text} The preview keeps the last good value.` : '';
  }

  /** Read a control: { value }, or { error } when it does not hold a value of the prop's type. */
  function read(p, c) {
    if (p.type === 'Boolean') return { value: c.checked };
    if (p.type === 'Number') return c.value === '' || !Number.isFinite(c.valueAsNumber) ? { error: 'Enter a number.' } : { value: c.valueAsNumber };
    if (!isRich(p)) return { value: c.value };
    let value;
    try { value = JSON.parse(c.value); } catch (err) { return { error: jsonError(c.value, err) }; }
    if (p.type === 'Array' && !Array.isArray(value)) return { error: 'This prop takes a list: start with [ and end with ].' };
    if (p.type === 'Object' && value !== null && typeof value !== 'object' && !/any JSON/i.test(p.doc)) return { error: 'This prop takes an object: start with { and end with }.' };
    const held = base[p.name]?.value;
    if (p.type === 'Object' && Array.isArray(value) && held && !Array.isArray(held)) return { error: 'This prop holds an object here, not a list: start with { and end with }.' };
    return { value };
  }

  function mark() {
    order.forEach((p, i) => fieldOf(i).closest('.c-field').toggleAttribute('data-edited', p.name in edits));
  }

  let typing = 0;
  function take(c) {
    const i = Number(c.dataset.i);
    const p = order[i];
    const { value, error } = read(p, c);
    fault(i, error || '');
    if (error) return;
    const held = base[p.name]?.value;
    // Text typed into a prop that holds a number (a timestamp) is the same value until it reads differently.
    const back = same(value, held) || (typeof value === 'string' && value === String(held ?? ''));
    const before = p.name in edits ? edits[p.name] : held;
    if (back) delete edits[p.name]; else edits[p.name] = value;
    mark();
    const now = back ? held : value;
    if (!same(now, before)) onEdit(p.name, now, edits);
  }
  el.addEventListener('input', (e) => {
    const c = e.target.closest('[data-i]');
    if (!c) return;
    clearTimeout(typing);
    // Half-typed JSON is not a mistake yet: wait for a pause before judging it.
    if (c.localName === 'textarea') typing = setTimeout(() => take(c), 350); else take(c);
  });
  el.addEventListener('focusout', (e) => { if (e.target.localName === 'textarea' && !e.target.disabled) { clearTimeout(typing); take(e.target); } });
  // Tab leaves the JSON box, as everywhere else: indenting is not worth a keyboard trap.

  api.reset = () => {
    clearTimeout(typing);
    edits = {};
    order.forEach((_, i) => show(i));
    mark();
    onReset();
    say('Props are back to the example');
  };

  function load(values, count = 1) {
    clearTimeout(typing);
    edits = {};
    base = values || {};
    list.hidden = !values;
    none.hidden = Boolean(values) && count < 2;
    if (!values) none.textContent = 'This example makes the part from its script, when it is needed. Choose another state to change its props.';
    else {
      if (count > 1) none.textContent = `This example shows ${count} of them. The panel changes the first.`;
      order.forEach((_, i) => show(i));
    }
    mark();
  }

  for (const c of $$('[data-i]', el)) c.disabled = true; // until the example has said what it holds
  return api;
}
