// Sizing of the two-pane canvas layout, and the checklist reducers. DOM-free.

/**
 * Clamp the first pane's share (0..1) of `total` px so neither pane drops under its minimum.
 * When both minimums cannot fit, the space is shared in proportion to them.
 */
export function clampSplit(fraction, total, { minA = 280, minB = 360 } = {}) {
  const f = Number.isFinite(fraction) ? fraction : 0.4;
  if (!(total > 0)) return Math.min(1, Math.max(0, f));
  if (minA + minB >= total) return minA / (minA + minB);
  return Math.min((total - minB) / total, Math.max(minA / total, f));
}

/** The range the separator can move in, as whole percentages for aria-valuemin / aria-valuemax. */
export function splitBounds(total, opts) {
  return { min: Math.round(clampSplit(0, total, opts) * 100), max: Math.round(clampSplit(1, total, opts) * 100) };
}

/** Next share after a key press on the separator. Returns null for keys the separator ignores. */
export function splitKey(fraction, key, total, opts = {}, { step = 0.02, big = 0.1, shift = false, rtl = false, initial = 0.4 } = {}) {
  const by = (shift ? big : step) * (rtl ? -1 : 1);
  let next;
  if (key === 'ArrowLeft') next = fraction - by;
  else if (key === 'ArrowRight') next = fraction + by;
  else if (key === 'Home') next = 0;
  else if (key === 'End') next = 1;
  else if (key === 'Enter') next = initial;
  else return null;
  return clampSplit(next, total, opts);
}

/** Is the layout too narrow for two panes side by side? */
export const isStacked = (total, { minA = 280, minB = 360 } = {}) => total > 0 && total < minA + minB;

/* ---------- checklist ----------
   Item = { id, label, owner: 'you'|'agent', status: 'todo'|'doing'|'done'|'blocked',
            evidence?: { label, href }, note?, changedAt?, changedBy? } */

/** Ids of the items somebody else changed after the user last looked. */
export function changedSince(items, lastSeen, seen = new Set()) {
  if (!lastSeen) return [];
  return (items || [])
    .filter((i) => i.changedBy && i.changedBy !== 'you' && Number(i.changedAt) > Number(lastSeen) && !seen.has(i.id))
    .map((i) => i.id);
}

const touch = (items, id, patch, by, at) => items.map((i) => (i.id === id ? { ...i, ...patch, changedBy: by, changedAt: at } : i));

export const setItemStatus = (items, id, status, { by = 'you', at = Date.now() } = {}) => touch(items, id, { status }, by, at);
export const setItemOwner = (items, id, owner, { by = 'you', at = Date.now() } = {}) => touch(items, id, { owner }, by, at);

export function addItem(items, label, { owner = 'you', at = Date.now(), id } = {}) {
  const text = String(label ?? '').trim();
  if (!text) return items;
  const ids = new Set(items.map((i) => i.id));
  let n = items.length + 1;
  while (ids.has(`item-${n}`)) n++;
  return [...items, { id: id || `item-${n}`, label: text, owner, status: 'todo', changedBy: 'you', changedAt: at }];
}

/** "3 of 7 done · 2 with Refund agent · 1 blocked" */
export function progressLabel(items, agent = 'the agent') {
  const list = items || [];
  if (!list.length) return 'Nothing on the list yet';
  const done = list.filter((i) => i.status === 'done').length;
  const theirs = list.filter((i) => i.status !== 'done' && i.owner !== 'you').length;
  const blocked = list.filter((i) => i.status === 'blocked').length;
  return [`${done} of ${list.length} done`, theirs ? `${theirs} with ${agent}` : '', blocked ? `${blocked} blocked` : ''].filter(Boolean).join(' · ');
}
