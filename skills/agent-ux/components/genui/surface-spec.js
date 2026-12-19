// Surface spec: the declarative UI description an agent may send (A2UI-shaped: a flat list of
// components with ids, a root id, and a data model). The agent describes; the app draws with its
// own components. This module is DOM-free: catalog, strict validation, data binding, data patches.
//
// A spec either passes validateSurface() completely or is not rendered at all.

export const LIMITS = {
  nodes: 200, depth: 6, string: 2000, dataUrl: 200000, url: 2048,
  rows: 500, columns: 12, fields: 30, options: 30, items: 200, dataNodes: 5000, dataDepth: 10,
};

export const FIELD_TYPES = ['text', 'email', 'number', 'textarea', 'select', 'date', 'checkbox'];
export const COLUMN_TYPES = ['text', 'number', 'money', 'date'];
export const BADGE_TIERS = ['read', 'write', 'costly'];
export const BADGE_STATUSES = ['pending', 'running', 'waiting', 'done', 'failed', 'skipped', 'undone', 'info'];

const ID = /^[A-Za-z][A-Za-z0-9_.:-]{0,63}$/;
const FORBIDDEN_KEYS = new Set(['__proto__', 'prototype', 'constructor']);
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const isPrimitive = (v) => v === null || ['string', 'number', 'boolean'].includes(typeof v);
const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);

/* ---------- tiny schema language for the catalog ---------- */

const s = (o = {}) => ({ kind: 'string', ...o });
const n = (o = {}) => ({ kind: 'number', ...o });
const b = () => ({ kind: 'boolean' });
const en = (values) => ({ kind: 'enum', values });
const id = () => ({ kind: 'id' });
const arr = (of, o = {}) => ({ kind: 'array', of, ...o });
const obj = (props, required = []) => ({ kind: 'object', props, required });
const prim = () => ({ kind: 'primitive' });
const any = (...schemas) => ({ kind: 'any', schemas });

const option = obj({ id: id(), label: s({ max: 200 }), detail: s({ max: 400 }) }, ['id', 'label']);
const selectOption = any(s({ max: 200 }), obj({ value: s({ max: 200 }), label: s({ max: 200 }) }, ['value', 'label']));
const field = obj({
  name: id(), label: s({ max: 200 }), type: en(FIELD_TYPES), required: b(), hint: s({ max: 400 }),
  options: arr(selectOption, { min: 1, max: LIMITS.options }),
  min: any(n(), s({ max: 10 })), max: any(n(), s({ max: 10 })), step: n(), maxLength: n({ int: true, min: 1, max: 5000 }),
  autocomplete: s({ max: 40, pattern: /^[a-z0-9 -]+$/ }), value: prim(),
}, ['name', 'label', 'type']);
const column = obj({ key: id(), label: s({ max: 120 }), type: en(COLUMN_TYPES), currency: s({ max: 3, pattern: /^[A-Z]{3}$/ }), sum: b() }, ['key', 'label']);
const row = { kind: 'row' };
const action = obj({ id: id(), label: s({ max: 80 }), primary: b() }, ['id', 'label']);

/**
 * The catalog: every component type an agent may use, and every prop it may set.
 * `bind: true` means the prop also accepts `{ "path": "/pointer/into/data" }`.
 */
export const CATALOG = {
  text: { props: { text: s({ bind: true }), tone: en(['default', 'muted', 'strong']) }, required: ['text'] },
  heading: { props: { text: s({ bind: true, max: 200 }), level: en([2, 3, 4]) }, required: ['text'] },
  list: { props: { items: arr(s({ max: 500 }), { bind: true, max: LIMITS.items }), ordered: b() }, required: ['items'] },
  'key-value': {
    props: { items: arr(obj({ label: s({ max: 120 }), value: any(s({ bind: true }), n(), b()) }, ['label', 'value']), { bind: true, max: LIMITS.items }) },
    required: ['items'],
  },
  table: {
    props: {
      columns: arr(column, { min: 1, max: LIMITS.columns }), rows: arr(row, { bind: true, max: LIMITS.rows }),
      caption: s({ max: 200 }), name: id(), selectable: b(), rowKey: id(),
    },
    required: ['columns', 'rows'],
  },
  card: { props: { title: s({ bind: true, max: 200 }), children: arr(id(), { max: LIMITS.nodes }) }, required: ['children'], container: true },
  divider: { props: {}, required: [] },
  badge: { props: { kind: en(['tier', 'status']), value: s({ bind: true, max: 40 }), label: s({ max: 80 }) }, required: ['kind', 'value'] },
  choice: {
    props: {
      name: id(), label: s({ max: 200 }), options: arr(option, { min: 1, max: LIMITS.options }),
      multiple: b(), required: b(), value: any(s({ max: 64 }), arr(s({ max: 64 }), { max: LIMITS.options })),
    },
    required: ['label', 'options'],
  },
  form: { props: { name: id(), label: s({ max: 200 }), fields: arr(field, { min: 1, max: LIMITS.fields }) }, required: ['fields'] },
  'button-row': { props: { actions: arr(action, { min: 1, max: 2 }) }, required: ['actions'] },
  image: {
    props: { src: { kind: 'url' }, alt: s({ max: 300, min: 1 }), width: n({ int: true, min: 1, max: 2000 }), height: n({ int: true, min: 1, max: 2000 }) },
    required: ['src', 'alt'],
  },
  progress: { props: { value: n({ bind: true, min: 0 }), max: n({ min: 0 }), label: s({ max: 200 }) }, required: ['value', 'label'] },
};

export const COMPONENT_TYPES = Object.keys(CATALOG);

/* ---------- hostile content ---------- */

const HANDLER = /\bon(?:error|load|click|dblclick|mouse[a-z]+|key[a-z]+|focus[a-z]*|blur|submit|change|input|pointer[a-z]+|touch[a-z]+|animation[a-z]+|toggle|begin|wheel|drag[a-z]*|copy|paste)\s*=/i;
const TAG = /<\/?[A-Za-z!?]/;
const ENTITY = /&(?:#x?[0-9a-f]+|lt|gt|quot|amp|apos);/i;

/** Why a string is refused, or null. Rendering escapes everything anyway; this is the second lock. */
export function hostileReason(str) {
  if (TAG.test(str)) return 'markup';
  if (ENTITY.test(str)) return 'markup';
  if (HANDLER.test(str)) return 'script';
  const squeezed = str.replace(/[\u0000-\u0020\u007f-\u009f\u200b-\u200f\u2028\u2029\ufeff]/g, '').toLowerCase();
  if (/(?:javascript|vbscript|livescript):/.test(squeezed) || squeezed.includes('data:text/html') || squeezed.includes('data:image/svg')) return 'script';
  return null;
}

/** https:// (optionally limited to hosts) or a small raster data: URL. Returns an error message or null. */
export function checkImageUrl(src, { imageHosts } = {}) {
  if (typeof src !== 'string' || !src) return 'must be a string';
  if (/^data:/i.test(src)) {
    if (src.length > LIMITS.dataUrl) return `data URL is larger than ${LIMITS.dataUrl} characters`;
    return /^data:image\/(?:png|jpeg|gif|webp);base64,[A-Za-z0-9+/]+=*$/.test(src) ? null : 'only base64 png, jpeg, gif or webp data URLs are allowed';
  }
  if (src.length > LIMITS.url) return 'URL is too long';
  if (/[\u0000-\u0020"'<>\\`]/.test(src)) return 'URL contains characters that are not allowed';
  let url;
  try { url = new URL(src); } catch { return 'is not an absolute URL'; }
  if (url.protocol !== 'https:') return `scheme "${url.protocol}" is not allowed (https or data:image only)`;
  if (url.username || url.password) return 'URL must not carry credentials';
  if (Array.isArray(imageHosts) && !imageHosts.some((h) => url.hostname === h || url.hostname.endsWith('.' + h))) {
    return `host "${url.hostname}" is not on the image allowlist`;
  }
  return null;
}

/* ---------- validation ---------- */

function makeCtx(options) {
  const errors = [];
  return {
    options,
    errors,
    err(code, path, message) {
      if (errors.length < 50) errors.push({ code, path, message });
    },
  };
}

function checkString(value, sc, path, ctx) {
  const max = sc.max ?? LIMITS.string;
  if (value.length > max) ctx.err('too-long', path, `${path} is longer than ${max} characters`);
  if (sc.min && value.length < sc.min) ctx.err('missing-prop', path, `${path} must not be empty`);
  if (sc.pattern && !sc.pattern.test(value)) ctx.err('bad-value', path, `${path} has a value that is not allowed`);
  const why = hostileReason(value);
  if (why) ctx.err(why, path, `${path} contains ${why === 'markup' ? 'markup' : 'a script URL or event handler'}; surfaces carry plain text only`);
}

const isBinding = (v) => isObj(v) && Object.keys(v).length === 1 && typeof v.path === 'string';

function check(value, sc, path, ctx) {
  if (sc.bind && isBinding(value)) {
    if (!isPointer(value.path)) ctx.err('bad-binding', path, `${path}.path "${String(value.path).slice(0, 40)}" is not a valid data path (expected "/a/b")`);
    else ctx.bindings.push({ path, pointer: value.path });
    return;
  }
  switch (sc.kind) {
    case 'string':
      if (typeof value !== 'string') return ctx.err('bad-type', path, `${path} must be a string`);
      return checkString(value, sc, path, ctx);
    case 'number':
      if (typeof value !== 'number' || !Number.isFinite(value)) return ctx.err('bad-type', path, `${path} must be a finite number`);
      if (sc.int && !Number.isInteger(value)) ctx.err('bad-value', path, `${path} must be a whole number`);
      if (sc.min != null && value < sc.min) ctx.err('bad-value', path, `${path} must be at least ${sc.min}`);
      if (sc.max != null && value > sc.max) ctx.err('bad-value', path, `${path} must be at most ${sc.max}`);
      return;
    case 'boolean':
      if (typeof value !== 'boolean') ctx.err('bad-type', path, `${path} must be true or false`);
      return;
    case 'enum':
      if (!sc.values.includes(value)) ctx.err('bad-value', path, `${path} must be one of: ${sc.values.join(', ')}`);
      return;
    case 'id':
      if (typeof value !== 'string' || !ID.test(value)) ctx.err('bad-id', path, `${path} must be an id (letters, digits, _ . : -, starting with a letter)`);
      return;
    case 'primitive':
      if (!isPrimitive(value)) return ctx.err('bad-type', path, `${path} must be a string, number or boolean`);
      if (typeof value === 'string') checkString(value, {}, path, ctx);
      return;
    case 'url': {
      const problem = checkImageUrl(value, ctx.options);
      if (problem) ctx.err('url-not-allowed', path, `${path}: ${problem}`);
      return;
    }
    case 'row':
      if (!isObj(value)) return ctx.err('bad-type', path, `${path} must be an object of cell values`);
      for (const [k, v] of Object.entries(value)) {
        if (FORBIDDEN_KEYS.has(k)) ctx.err('forbidden-key', path, `${path} uses the reserved key "${k}"`);
        else if (!isPrimitive(v)) ctx.err('bad-type', `${path}.${k}`, `${path}.${k} must be a string, number or boolean`);
        else if (typeof v === 'string') checkString(v, {}, `${path}.${k}`, ctx);
      }
      return;
    case 'array':
      if (!Array.isArray(value)) return ctx.err('bad-type', path, `${path} must be a list`);
      if (sc.min != null && value.length < sc.min) ctx.err('bad-value', path, `${path} needs at least ${sc.min} item${sc.min === 1 ? '' : 's'}`);
      if (sc.max != null && value.length > sc.max) return ctx.err('too-many', path, `${path} has ${value.length} items; the limit is ${sc.max}`);
      value.forEach((v, i) => check(v, sc.of, `${path}[${i}]`, ctx));
      return;
    case 'object':
      if (!isObj(value)) return ctx.err('bad-type', path, `${path} must be an object`);
      for (const k of Object.keys(value)) {
        if (FORBIDDEN_KEYS.has(k)) ctx.err('forbidden-key', path, `${path} uses the reserved key "${k}"`);
        else if (!own(sc.props, k)) ctx.err('unknown-prop', `${path}.${k}`, `${path} has an unknown property "${k}"`);
        else check(value[k], sc.props[k], `${path}.${k}`, ctx);
      }
      for (const k of sc.required) if (!own(value, k)) ctx.err('missing-prop', `${path}.${k}`, `${path} is missing "${k}"`);
      return;
    case 'any': {
      for (const alt of sc.schemas) {
        const probe = { ...ctx, errors: [], bindings: [], err(code, p, m) { this.errors.push({ code, path: p, message: m }); } };
        check(value, alt, path, probe);
        if (!probe.errors.length) { ctx.bindings.push(...probe.bindings); return; }
        // A hostile string is reported as such, not as a type mismatch.
        const hostile = probe.errors.find((e) => e.code === 'markup' || e.code === 'script');
        if (hostile) return ctx.err(hostile.code, hostile.path, hostile.message);
      }
      ctx.err('bad-type', path, `${path} has a value of the wrong type`);
      return;
    }
    default:
      ctx.err('bad-type', path, `${path} cannot be checked`);
  }
}

// The data model: JSON only, no reserved keys, no markup in any string, bounded.
function checkData(value, path, ctx, depth = 0, counter = { n: 0 }) {
  if (++counter.n > LIMITS.dataNodes) {
    if (counter.n === LIMITS.dataNodes + 1) ctx.err('too-many', path, `The data model has more than ${LIMITS.dataNodes} values`);
    return;
  }
  if (depth > LIMITS.dataDepth) return ctx.err('too-deep', path, `${path} is nested deeper than ${LIMITS.dataDepth} levels`);
  if (typeof value === 'string') {
    if (value.length > LIMITS.string) ctx.err('too-long', path, `${path} is longer than ${LIMITS.string} characters`);
    const why = hostileReason(value);
    if (why) ctx.err(why, path, `${path} contains ${why === 'markup' ? 'markup' : 'a script URL or event handler'}`);
    return;
  }
  if (value === null || typeof value === 'boolean') return;
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) ctx.err('bad-type', path, `${path} must be a finite number`);
    return;
  }
  if (Array.isArray(value)) return value.forEach((v, i) => checkData(v, `${path}/${i}`, ctx, depth + 1, counter));
  if (isObj(value)) {
    for (const [k, v] of Object.entries(value)) {
      if (FORBIDDEN_KEYS.has(k)) ctx.err('forbidden-key', path, `${path} uses the reserved key "${k}"`);
      else checkData(v, `${path}/${k}`, ctx, depth + 1, counter);
    }
    return;
  }
  ctx.err('bad-type', path, `${path} is a ${typeof value}; only JSON values are allowed`);
}

function uniqueBy(list, key, path, what, ctx) {
  if (!Array.isArray(list)) return;
  const seen = new Set();
  for (const item of list) {
    const k = isObj(item) ? item[key] : item;
    if (k === undefined) continue;
    if (seen.has(k)) ctx.err('duplicate', path, `${path} has two ${what} called "${String(k)}"`);
    seen.add(k);
  }
}

/**
 * validateSurface(spec, { imageHosts? }) -> { ok, errors: [{ code, path, message }], warnings: string[] }
 * Rejects: unknown component types and props, missing or malformed props, more than 200 nodes,
 * nesting deeper than 6, dangling / cyclic / shared / unreachable children, image URLs that are
 * not https or small raster data URLs, and any string that looks like markup or script.
 */
export function validateSurface(spec, options = {}) {
  const ctx = makeCtx(options);
  ctx.bindings = [];
  const warnings = [];
  const done = () => ({ ok: ctx.errors.length === 0, errors: ctx.errors, warnings });

  if (!isObj(spec)) {
    ctx.err('bad-type', 'spec', 'A surface must be an object with id, root and components');
    return done();
  }
  for (const k of Object.keys(spec)) {
    if (!['id', 'title', 'root', 'components', 'data'].includes(k)) ctx.err('unknown-prop', `spec.${k}`, `The surface has an unknown property "${k}"`);
  }
  check(spec.id, id(), 'spec.id', ctx);
  if (spec.title !== undefined) check(spec.title, s({ max: 200 }), 'spec.title', ctx);
  if (typeof spec.root !== 'string') ctx.err('missing-prop', 'spec.root', 'The surface must name its root component');

  const comps = spec.components;
  if (!Array.isArray(comps) || !comps.length) {
    ctx.err('missing-prop', 'spec.components', 'The surface has no components');
    return done();
  }
  if (comps.length > LIMITS.nodes) {
    ctx.err('too-many', 'spec.components', `The surface has ${comps.length} components; the limit is ${LIMITS.nodes}`);
    return done();
  }

  const byId = new Map();
  comps.forEach((c, i) => {
    const at = `components[${i}]`;
    if (!isObj(c)) return ctx.err('bad-type', at, `${at} must be an object`);
    const name = typeof c.id === 'string' && ID.test(c.id) ? `component "${c.id}"` : at;
    if (typeof c.id !== 'string' || !ID.test(c.id)) ctx.err('bad-id', `${at}.id`, `${at} needs a valid id`);
    else if (byId.has(c.id)) ctx.err('duplicate', `${at}.id`, `Two components share the id "${c.id}"`);
    else byId.set(c.id, c);
    const def = typeof c.type === 'string' && own(CATALOG, c.type) ? CATALOG[c.type] : null;
    if (!def) return ctx.err('unknown-type', `${at}.type`, `${name} has the type "${String(c.type).slice(0, 40)}", which is not in the catalog`);
    for (const k of Object.keys(c)) {
      if (k === 'id' || k === 'type') continue;
      if (FORBIDDEN_KEYS.has(k)) ctx.err('forbidden-key', at, `${name} uses the reserved key "${k}"`);
      else if (!own(def.props, k)) ctx.err('unknown-prop', `${at}.${k}`, `${name} (${c.type}) has an unknown property "${k}"`);
      else check(c[k], def.props[k], `${name}.${k}`, ctx);
    }
    for (const k of def.required) if (!own(c, k)) ctx.err('missing-prop', `${at}.${k}`, `${name} (${c.type}) is missing "${k}"`);

    // Rules a schema cannot say.
    if (c.type === 'button-row' && Array.isArray(c.actions)) {
      if (c.actions.filter((a) => isObj(a) && a.primary === true).length > 1) ctx.err('bad-value', `${at}.actions`, `${name} has more than one primary action`);
      uniqueBy(c.actions, 'id', `${name}.actions`, 'actions', ctx);
    }
    if (c.type === 'choice') uniqueBy(c.options, 'id', `${name}.options`, 'options', ctx);
    if (c.type === 'table') uniqueBy(c.columns, 'key', `${name}.columns`, 'columns', ctx);
    if (c.type === 'form' && Array.isArray(c.fields)) {
      uniqueBy(c.fields, 'name', `${name}.fields`, 'fields', ctx);
      c.fields.forEach((f) => {
        if (isObj(f) && f.type === 'select' && !Array.isArray(f.options)) ctx.err('missing-prop', `${at}.fields`, `${name}: select field "${String(f.name)}" needs options`);
      });
    }
  });

  // Tree shape: every child exists, has one parent, no cycles, bounded depth, nothing orphaned.
  const root = typeof spec.root === 'string' ? byId.get(spec.root) : null;
  if (typeof spec.root === 'string' && !root) ctx.err('bad-ref', 'spec.root', `The root "${spec.root.slice(0, 40)}" is not one of the components`);
  const seen = new Set();
  const walk = (c, depth, trail) => {
    if (trail.has(c.id)) return ctx.err('cycle', `component "${c.id}"`, `Component "${c.id}" contains itself`);
    if (seen.has(c.id)) return ctx.err('shared-child', `component "${c.id}"`, `Component "${c.id}" is used in two places`);
    seen.add(c.id);
    if (depth > LIMITS.depth) return ctx.err('too-deep', `component "${c.id}"`, `Component "${c.id}" is nested deeper than ${LIMITS.depth} levels`);
    if (!Array.isArray(c.children)) return;
    const inner = new Set(trail).add(c.id);
    for (const childId of c.children) {
      const child = typeof childId === 'string' ? byId.get(childId) : null;
      if (!child) ctx.err('bad-ref', `component "${c.id}"`, `Component "${c.id}" refers to a missing child "${String(childId).slice(0, 40)}"`);
      else walk(child, depth + 1, inner);
    }
  };
  if (root) {
    walk(root, 1, new Set());
    for (const cid of byId.keys()) {
      if (!seen.has(cid)) ctx.err('orphan', `component "${cid}"`, `Component "${cid}" is not reachable from the root`);
    }
  }

  if (spec.data !== undefined) {
    if (!isObj(spec.data)) ctx.err('bad-type', 'spec.data', 'The data model must be an object');
    else checkData(spec.data, 'data', ctx);
  }
  if (!ctx.errors.length) {
    for (const bnd of ctx.bindings) {
      if (resolvePointer(spec.data ?? {}, bnd.pointer) === undefined) warnings.push(`${bnd.path} is bound to "${bnd.pointer}", which is not in the data model yet`);
    }
  }
  return done();
}

/* ---------- data binding ---------- */

const isPointer = (p) => typeof p === 'string' && (p === '' || p.startsWith('/')) && p.length <= 512 && !pointerKeys(p).some((k) => FORBIDDEN_KEYS.has(k));

function pointerKeys(pointer) {
  if (pointer === '') return [];
  return pointer.slice(1).split('/').map((k) => k.replace(/~1/g, '/').replace(/~0/g, '~'));
}

/** resolvePointer({ a: { b: [10, 20] } }, '/a/b/1') -> 20. Undefined when the path does not exist. */
export function resolvePointer(data, pointer) {
  if (!isPointer(pointer)) return undefined;
  let v = data;
  for (const key of pointerKeys(pointer)) {
    if (Array.isArray(v)) {
      if (!/^(?:0|[1-9]\d*)$/.test(key)) return undefined;
      v = v[Number(key)];
    } else if (isObj(v) && own(v, key)) v = v[key];
    else return undefined;
  }
  return v;
}

function setIn(node, keys, i, value) {
  if (i === keys.length) return value;
  const key = keys[i];
  if (Array.isArray(node)) {
    const idx = key === '-' ? node.length : /^(?:0|[1-9]\d*)$/.test(key) ? Number(key) : -1;
    if (idx < 0 || idx > node.length) throw new Error(`"${key}" is not a valid index`);
    const copy = node.slice();
    copy[idx] = setIn(node[idx], keys, i + 1, value);
    return copy;
  }
  if (node !== undefined && !isObj(node)) throw new Error(`cannot set "${key}" inside a value that is not an object or list`);
  const baseObj = node || {};
  return { ...baseObj, [key]: setIn(own(baseObj, key) ? baseObj[key] : undefined, keys, i + 1, value) };
}

function removeIn(node, keys, i) {
  const key = keys[i];
  const last = i === keys.length - 1;
  if (Array.isArray(node)) {
    const idx = /^(?:0|[1-9]\d*)$/.test(key) ? Number(key) : -1;
    if (idx < 0 || idx >= node.length) throw new Error(`nothing to remove at index "${key}"`);
    const copy = node.slice();
    if (last) copy.splice(idx, 1);
    else copy[idx] = removeIn(node[idx], keys, i + 1);
    return copy;
  }
  if (!isObj(node) || !own(node, key)) throw new Error(`nothing to remove at "${key}"`);
  const copy = { ...node };
  if (last) delete copy[key];
  else copy[key] = removeIn(node[key], keys, i + 1);
  return copy;
}

/**
 * applyDataPatch(data, patch) -> { ok, data, errors }
 * patch: one op or a list of ops, applied atomically (all or none):
 *   { op: 'set', path: '/order/status', value: 'refunded' }     also accepts 'add' and 'replace'
 *   { op: 'append', path: '/order/notes', value: 'Called customer' }
 *   { op: 'remove', path: '/order/draft' }
 * Never mutates `data`; untouched branches keep their identity. The result must still be a valid
 * data model (JSON only, no markup, no reserved keys), otherwise ok is false and data is unchanged.
 */
export function applyDataPatch(data, patch) {
  const ops = Array.isArray(patch) ? patch : [patch];
  const errors = [];
  let next = isObj(data) ? data : {};
  ops.forEach((op, i) => {
    if (errors.length) return;
    const at = `patch[${i}]`;
    if (!isObj(op) || typeof op.path !== 'string') return errors.push({ code: 'bad-patch', path: at, message: `${at} must be { op, path, value }` });
    if (!isPointer(op.path) || op.path === '') return errors.push({ code: 'bad-binding', path: at, message: `${at}.path is not a valid data path` });
    const keys = pointerKeys(op.path);
    try {
      if (op.op === 'set' || op.op === 'add' || op.op === 'replace') {
        if (op.value === undefined) throw new Error('a value is required');
        next = setIn(next, keys, 0, op.value);
      } else if (op.op === 'append') {
        const target = resolvePointer(next, op.path);
        if (target !== undefined && !Array.isArray(target)) throw new Error('append needs a list at that path');
        next = setIn(next, target === undefined ? keys : [...keys, '-'], 0, target === undefined ? [op.value] : op.value);
      } else if (op.op === 'remove') {
        next = removeIn(next, keys, 0);
      } else throw new Error(`unknown op "${String(op.op).slice(0, 20)}"`);
    } catch (err) {
      errors.push({ code: 'bad-patch', path: at, message: `${at} (${op.path}): ${err.message}` });
    }
  });
  if (!errors.length) {
    const ctx = makeCtx({});
    checkData(next, 'data', ctx);
    errors.push(...ctx.errors);
  }
  return errors.length ? { ok: false, data, errors } : { ok: true, data: next, errors: [] };
}

function bind(value, data) {
  if (isBinding(value)) return resolvePointer(data, value.path);
  if (Array.isArray(value)) return value.map((v) => bind(v, data));
  if (isObj(value)) {
    const out = {};
    for (const [k, v] of Object.entries(value)) out[k] = bind(v, data);
    return out;
  }
  return value;
}

/**
 * resolveSurface(spec, data = spec.data) -> tree | null
 * Turns a VALID spec into the tree the renderer walks: { id, type, ...props with bindings resolved,
 * children: [tree] }. Call validateSurface first; returns null if the root is missing.
 */
export function resolveSurface(spec, data = spec?.data ?? {}) {
  const byId = new Map((spec?.components || []).map((c) => [c.id, c]));
  const build = (cid, depth) => {
    const c = byId.get(cid);
    if (!c || depth > LIMITS.depth) return null;
    const node = {};
    for (const [k, v] of Object.entries(c)) node[k] = k === 'children' || k === 'id' || k === 'type' ? v : bind(v, data);
    node.children = Array.isArray(c.children) ? c.children.map((x) => build(x, depth + 1)).filter(Boolean) : [];
    return node;
  };
  return build(spec?.root, 1);
}

/** One line per error, for the plain-text fallback and for logs. */
export const formatErrors = (errors) => errors.map((e) => e.message);
