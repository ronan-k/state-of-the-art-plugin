// Isometric story engine. Own code: SVG, 2:1 projection, layered scene, looped dot
// timeline, camera that reframes each scene. A chapter is data (see story.js):
// entities on a grid, links, scenes with flows.

import { LANGS } from './i18n.js';

const NS = 'http://www.w3.org/2000/svg';
const UX = 40; // screen px per grid unit, sideways
const UY = 20; // screen px per grid unit, downwards
const MIN_VIEW = 440; // the camera never zooms in closer than this width

/** Grid (x, y, height) to screen. x runs down-right, y runs down-left. */
export const P = (x, y, z = 0) => [(x - y) * UX, (x + y) * UY - z];

const f = (n) => Math.round(n * 100) / 100;
const pt = (p) => `${f(p[0])},${f(p[1])}`;
const boxOf = (pts) => [
  Math.min(...pts.map((p) => p[0])), Math.min(...pts.map((p) => p[1])),
  Math.max(...pts.map((p) => p[0])), Math.max(...pts.map((p) => p[1])),
];
const union = (a, b) => (a ? [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])] : b.slice());
const hit = (a, b) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];

function el(tag, attrs = {}, parent) {
  const node = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) if (v !== undefined && v !== null) node.setAttribute(k, v);
  if (parent) parent.appendChild(node);
  return node;
}

/** Closed polygon with rounded corners. */
function roundedPath(pts, r) {
  const n = pts.length;
  let d = '';
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i + n - 1) % n];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % n];
    const l1 = Math.hypot(p0[0] - p1[0], p0[1] - p1[1]);
    const l2 = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]);
    const rr = Math.min(r, l1 / 2, l2 / 2);
    const a = [p1[0] + ((p0[0] - p1[0]) / l1) * rr, p1[1] + ((p0[1] - p1[1]) / l1) * rr];
    const b = [p1[0] + ((p2[0] - p1[0]) / l2) * rr, p1[1] + ((p2[1] - p1[1]) / l2) * rr];
    d += `${i === 0 ? 'M' : 'L'}${pt(a)} Q${pt(p1)} ${pt(b)} `;
  }
  return `${d}Z`;
}

const ICONS = {
  shield: 'M12 3l7 3v5c0 4.6-3 8.3-7 10-4-1.7-7-5.4-7-10V6z',
  bolt: 'M13 2L5 14h6l-1 8 8-12h-6z',
  chat: 'M4 5h16v11H10l-6 4z',
  cards: 'M4 9h12v10H4z M8 5h12v10',
  check: 'M5 12l5 5 9-10',
  ticket: 'M4 7h16v3a2 2 0 000 4v3H4v-3a2 2 0 000-4z M14 7v10',
  globe: 'M12 3a9 9 0 100 18 9 9 0 000-18z M3 12h18 M12 3c3.2 3 3.2 15 0 18 M12 3c-3.2 3-3.2 15 0 18',
  spark: 'M12 3l2.2 6.8L21 12l-6.8 2.2L12 21l-2.2-6.8L3 12l6.8-2.2z',
  window: 'M4 5h16v14H4z M4 9h16',
  book: 'M6 4h9a3 3 0 013 3v13H9a3 3 0 01-3-3z M9 4v13',
  cog: 'M12 8a4 4 0 100 8 4 4 0 000-8z M12 2v4 M12 18v4 M2 12h4 M18 12h4 M5 5l3 3 M16 16l3 3 M19 5l-3 3 M8 16l-3 3',
  list: 'M5 7h14 M5 12h14 M5 17h9',
  mail: 'M4 6h16v12H4z M4 7l8 6 8-6',
  scale: 'M12 4v16 M6 20h12 M5 8h14 M5 8l-2 6h4z M19 8l-2 6h4z',
  lock: 'M7 11h10v9H7z M9 11V8a3 3 0 016 0v3',
  user: 'M12 4a4 4 0 100 8 4 4 0 000-8z M5 20c1-4 4-5 7-5s6 1 7 5',
  // interface icons
  chev: 'M6 9l6 6 6-6',
  moon: 'M20 14.5A8 8 0 019.5 4a8 8 0 1010.5 10.5z',
  sun: 'M12 7.5a4.5 4.5 0 100 9 4.5 4.5 0 000-9z M12 2v2.5 M12 19.5V22 M2 12h2.5 M19.5 12H22 M4.9 4.9l1.8 1.8 M17.3 17.3l1.8 1.8 M19.1 4.9l-1.8 1.8 M6.7 17.3l-1.8 1.8',
  replay: 'M5 12a7 7 0 107-7H8 M8 5l3-3 M8 5l3 3',
  pause: 'M8 5v14 M16 5v14',
  play: 'M7 5l12 7-12 7z',
  folder: 'M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2z',
  doc: 'M7 3h7l4 4v14H7z M14 3v4h4',
  clock: 'M12 4a8 8 0 100 16 8 8 0 000-16z M12 8v4l3 2',
  arrowR: 'M5 12h14 M13 6l6 6-6 6',
  arrowL: 'M19 12H5 M11 6l-6 6 6 6',
  info: 'M12 11v6 M12 7v.6',
};

/** Inline interface icon (HTML string). */
const ico = (name, size = 14) => `<svg class="ico" viewBox="0 0 24 24" width="${size}" height="${size}" aria-hidden="true"><path d="${ICONS[name] || ''}"/></svg>`;

const PEOPLE_TONES = ['brand', 'steel', 'violet', 'amber', 'green', 'mist'];

// ── Entity recipes ───────────────────────────────────────────────────────────

function drawBlock(g, e, uid) {
  const { x, y, w = 1.4, d = 1.4, h = 34, tone = 'mist', icon } = e;
  const x0 = x - w / 2, y0 = y - d / 2, x1 = x + w / 2, y1 = y + d / 2;
  const A = P(x0, y0, h), B = P(x1, y0, h), C = P(x1, y1, h), D = P(x0, y1, h);
  const B0 = P(x1, y0, 0), C0 = P(x1, y1, 0), D0 = P(x0, y1, 0);
  const r = Math.min(9, 4 + Math.min(w, d) * 3);
  const sil = roundedPath([A, B, B0, C0, D0, D], r);
  const clipId = `clip-${uid}`;

  el('path', { d: sil, class: 'b-base', transform: 'translate(0 6)' }, g);
  const clip = el('clipPath', { id: clipId }, g);
  el('path', { d: sil }, clip);
  const body = el('g', { 'clip-path': `url(#${clipId})` }, g);
  el('path', { d: sil, fill: `var(--t-${tone}-l)` }, body);
  el('path', { d: `M${pt(C)} L${pt(B)} L${pt(B0)} L${pt(C0)} Z`, fill: `var(--t-${tone}-r)` }, body);
  el('path', { d: roundedPath([A, B, C, D], r), fill: `var(--t-${tone}-t)` }, body);
  el('path', { d: `M${pt(D)} L${pt(C)} L${pt(B)}`, class: 'b-shine', transform: 'translate(0 1.8)' }, body);
  el('path', { d: `M${pt(C)} L${pt(C0)}`, class: 'b-crease' }, body);
  el('path', { d: sil, class: 'b-edge' }, g);

  const top = P(x, y, h);
  if (icon && ICONS[icon]) {
    const s = Math.min(1.9, 0.86 * Math.min(w, d));
    el('path', {
      d: ICONS[icon],
      class: `b-icon${tone === 'ink' ? ' b-icon--light' : ''}`,
      transform: `translate(${f(top[0])} ${f(top[1])}) matrix(${f(0.72 * s)} ${f(0.36 * s)} ${f(-0.72 * s)} ${f(0.36 * s)} 0 0) translate(-12 -12)`,
    }, g);
  }
  const box = boxOf([A, B, D, B0, C0, D0]);
  box[3] += 8;
  return { top, apex: A, front: C0, left: D0, right: B0, box };
}

function drawDb(g, e) {
  const { x, y, r = 0.5, h = 22, count = 1, tone = 'violet' } = e;
  const [cx, cy] = P(x, y, 0);
  const rx = r * UX * Math.SQRT2;
  const ry = rx / 2;
  el('ellipse', { cx: f(cx), cy: f(cy + 6), rx: f(rx), ry: f(ry), class: 'b-base' }, g);
  let topY = cy;
  for (let i = 0; i < count; i++) {
    const zb = cy - i * (h + 4);
    const zt = zb - h;
    el('path', {
      d: `M${f(cx - rx)},${f(zt)} L${f(cx - rx)},${f(zb)} A${f(rx)} ${f(ry)} 0 0 0 ${f(cx + rx)},${f(zb)} L${f(cx + rx)},${f(zt)} Z`,
      fill: `var(--t-${tone}-l)`, class: 'b-stroke',
    }, g);
    el('path', {
      d: `M${f(cx)},${f(zb + ry)} L${f(cx)},${f(zt + ry)} A${f(rx)} ${f(ry)} 0 0 0 ${f(cx + rx)},${f(zt)} L${f(cx + rx)},${f(zb)} A${f(rx)} ${f(ry)} 0 0 1 ${f(cx)},${f(zb + ry)} Z`,
      fill: `var(--t-${tone}-r)`, opacity: 0.55,
    }, g);
    el('ellipse', { cx: f(cx), cy: f(zt), rx: f(rx), ry: f(ry), fill: `var(--t-${tone}-t)`, class: 'b-stroke' }, g);
    el('ellipse', { cx: f(cx), cy: f(zt), rx: f(rx * 0.55), ry: f(ry * 0.55), class: 'b-ring' }, g);
    topY = zt;
  }
  return {
    top: [cx, topY], apex: [cx, topY - ry], front: [cx, cy + ry], left: [cx - rx, cy], right: [cx + rx, cy],
    box: [cx - rx, topY - ry, cx + rx, cy + ry + 8],
  };
}

function drawCrowd(g, e, uid) {
  const { x, y, w = 2, d = 2, people = 6 } = e;
  const anchors = drawBlock(g, { x, y, w, d, h: 8, tone: 'mist' }, uid);
  const cols = Math.ceil(Math.sqrt(people));
  const spots = [];
  for (let i = 0; i < people; i++) {
    const cxi = i % cols, cyi = Math.floor(i / cols);
    const rows = Math.ceil(people / cols);
    spots.push([
      x - w / 2 + ((cxi + 0.5) / cols) * w * 0.86 + w * 0.07,
      y - d / 2 + ((cyi + 0.5) / rows) * d * 0.86 + d * 0.07,
      i,
    ]);
  }
  spots.sort((a, b) => a[0] + a[1] - (b[0] + b[1]));
  for (const [px, py, i] of spots) {
    const [sx, sy] = P(px, py, 8);
    const tone = PEOPLE_TONES[i % PEOPLE_TONES.length];
    const p = el('g', { transform: `translate(${f(sx)} ${f(sy)})` }, g);
    el('rect', { x: -4.6, y: -17, width: 9.2, height: 17, rx: 4.6, fill: `var(--t-${tone}-l)`, class: 'b-stroke' }, p);
    el('circle', { cx: 0, cy: -22, r: 4.8, fill: `var(--t-${tone}-t)`, class: 'b-stroke' }, p);
  }
  anchors.box[1] -= 30;
  return anchors;
}

/** Floor area with a name written flat along one edge. */
function drawZone(g, e, label) {
  const { x0, y0, x1, y1, tone = 'mist' } = e;
  const pts = [P(x0, y0), P(x1, y0), P(x1, y1), P(x0, y1)];
  el('path', { d: roundedPath(pts, 10), class: 'zone', style: `fill: var(--t-${tone}-t)` }, g);
  const labelBoxes = [];
  if (label) {
    const text = label.toUpperCase();
    const adv = text.length * 8.6;
    let s, m, dir;
    if (e.labelEdge === 'left') {
      // along the upper-left edge, outside, reading up and to the right
      s = P(x0 - 0.3, y0 + (e.labelFrom ?? 2.2));
      m = '0.94 -0.47 0.94 0.47';
      dir = [0.94, -0.47];
    } else {
      // along the lower-left edge, outside, reading down and to the right
      s = P(x0 + (e.labelFrom ?? 0.25), y1 + 0.42);
      m = '0.94 0.47 -0.94 0.47';
      dir = [0.94, 0.47];
    }
    el('text', { class: 'zone-label', transform: `translate(${f(s[0])} ${f(s[1])}) matrix(${m} 0 0)` }, g).textContent = text;
    for (let k = 0; k <= 6; k++) {
      const q = [s[0] + (dir[0] * adv * k) / 6, s[1] + (dir[1] * adv * k) / 6];
      labelBoxes.push([q[0] - 9, q[1] - 12, q[0] + 9, q[1] + 6]);
    }
  }
  return { box: boxOf(pts), labelBoxes };
}

function drawPill(layer, text, sub, at) {
  const g = el('g', { class: 'pill', transform: `translate(${f(at[0])} ${f(at[1])})` }, layer);
  const wMain = text.length * 6.7 + 20;
  const wSub = sub ? sub.length * 5.75 + 20 : 0;
  const w = Math.max(wMain, wSub);
  const h = sub ? 34 : 22;
  el('rect', { x: f(-w / 2), y: 2.5, width: f(w), height: h, rx: 7, class: 'pill-drop' }, g);
  el('rect', { x: f(-w / 2), y: 0, width: f(w), height: h, rx: 7, class: 'pill-box' }, g);
  el('text', { x: 0, y: 15, class: 'pill-text' }, g).textContent = text;
  if (sub) el('text', { x: 0, y: 28, class: 'pill-sub' }, g).textContent = sub;
  return { g, box: [at[0] - w / 2 - 1, at[1] - 1, at[0] + w / 2 + 1, at[1] + h + 4] };
}

// ── Scene ────────────────────────────────────────────────────────────────────

export class Scene {
  constructor(svg, chapter, tr, reduced) {
    this.svg = svg;
    this.chapter = chapter;
    this.tr = tr;
    this.reduced = reduced;
    this.ents = new Map();
    this.links = new Map();
    this.spots = new Map();
    this.things = new Map(); // id -> { box, obstacles } for the camera
    this.packets = [];
    this.loop = 4000;
    this.t0 = performance.now();
    this.pausedAt = null;
    this.prevT = 0;
    this.raf = null;
    this.cam = null;
    this.camAnim = null;
    this.last = null;
    this.build();
  }

  build() {
    const { svg, chapter, tr } = this;
    svg.textContent = '';
    const defs = el('defs', {}, svg);
    const marker = el('marker', { id: 'arrow', viewBox: '0 0 10 10', refX: 8.5, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto-start-reverse' }, defs);
    el('path', { d: 'M1,1 L9,5 L1,9 Z', class: 'arrow-head' }, marker);
    const grid = el('pattern', { id: 'floor-grid', width: 80, height: 40, patternUnits: 'userSpaceOnUse', patternTransform: 'translate(-40 0)' }, defs);
    el('path', { d: 'M0 20 L40 0 L80 20 L40 40 Z', class: 'grid-line' }, grid);

    this.layers = {};
    // packet tags get their own layer above the objects, so a block never hides them
    for (const name of ['floor', 'links', 'packets', 'ents', 'over', 'tags', 'fx']) {
      this.layers[name] = el('g', { class: `layer-${name}` }, svg);
    }
    el('rect', { x: -6000, y: -6000, width: 12000, height: 12000, fill: 'url(#floor-grid)' }, this.layers.floor);

    for (const z of chapter.zones || []) {
      // everything starts hidden; the first scene reveals what it needs
      const g = el('g', { class: 'ent ent--zone is-hidden', 'data-id': z.id }, this.layers.floor);
      const zone = drawZone(g, z, tr(z.label));
      this.ents.set(z.id, { g, def: z });
      this.things.set(z.id, { box: zone.labelBoxes.reduce(union, zone.box), obstacles: zone.labelBoxes });
    }

    const sorted = [...chapter.entities].sort((a, b) => a.x + a.y - (b.x + b.y));
    sorted.forEach((e, i) => {
      // spotlight tile on the floor, under the object
      const m = 0.3;
      let spot;
      if (e.type === 'db') {
        const [cx, cy] = P(e.x, e.y);
        const rx = (e.r || 0.5) * UX * Math.SQRT2 + 16;
        spot = el('ellipse', { cx: f(cx), cy: f(cy + 2), rx: f(rx), ry: f(rx / 2), class: 'spot' }, this.layers.floor);
      } else {
        const w = e.w ?? (e.type === 'crowd' ? 2 : 1.4), d = e.d ?? (e.type === 'crowd' ? 2 : 1.4);
        const q = [P(e.x - w / 2 - m, e.y - d / 2 - m), P(e.x + w / 2 + m, e.y - d / 2 - m), P(e.x + w / 2 + m, e.y + d / 2 + m), P(e.x - w / 2 - m, e.y + d / 2 + m)];
        spot = el('path', { d: roundedPath(q.map((p) => [p[0], p[1] + 3]), 10), class: 'spot' }, this.layers.floor);
      }
      this.spots.set(e.id, spot);

      const g = el('g', { class: `ent ent--${e.type || 'block'} is-hidden`, 'data-id': e.id }, this.layers.ents);
      const inner = el('g', { class: 'ent-in' }, g);
      let anchors;
      if (e.type === 'db') anchors = drawDb(inner, e);
      else if (e.type === 'crowd') anchors = drawCrowd(inner, e, `${chapter.id}-${i}`);
      else anchors = drawBlock(inner, e, `${chapter.id}-${i}`);
      const boxes = [anchors.box];
      let pill = null;
      const label = tr(e.label);
      if (label) {
        // Label below the front corner by default; above the object for back-row objects.
        const sub = tr(e.sub);
        const off = e.labelAt || [0, 0];
        const above = e.labelPos === 'top';
        const at = above
          ? [anchors.apex[0] + off[0], anchors.apex[1] - (sub ? 46 : 34) + off[1]]
          : [anchors.front[0] + off[0], anchors.front[1] + 12 + off[1]];
        const made = drawPill(this.layers.over, label, sub, at);
        pill = made.g;
        pill.classList.add('is-hidden');
        pill.dataset.for = e.id;
        boxes.push(made.box);
      }
      this.ents.set(e.id, { g, def: e, pill, anchors });
      this.things.set(e.id, { box: boxes.reduce(union), obstacles: boxes });
    });

    for (const l of chapter.links || []) {
      const pts = l.pts.map(([x, y]) => P(x, y));
      const d = pts.map((p, i) => `${i ? 'L' : 'M'}${pt(p)}`).join(' ');
      const path = el('path', {
        d, class: `link ${l.dashed ? 'link--dashed' : 'link--solid'} is-hidden`, 'data-id': l.id,
        'marker-end': l.arrow === false ? null : 'url(#arrow)',
        'marker-start': l.both ? 'url(#arrow)' : null,
      }, this.layers.links);
      const cum = [0];
      for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
      const link = { path, pts, cum, len: cum[cum.length - 1], def: l };
      this.links.set(l.id, link);
      const obstacles = [];
      for (let s = 0; s <= link.len; s += 16) {
        const q = this.pointOn(link, s, false);
        obstacles.push([q[0] - 6, q[1] - 6, q[0] + 6, q[1] + 6]);
      }
      const b = boxOf(pts);
      this.things.set(l.id, { box: [b[0] - 8, b[1] - 8, b[2] + 8, b[3] + 8], obstacles });
    }
  }

  /** Point at distance s along a link (rev = travel backwards). */
  pointOn(link, s, rev) {
    const { pts, cum, len } = link;
    const dist = Math.max(0, Math.min(len, rev ? len - s : s));
    let i = 1;
    while (i < cum.length - 1 && cum[i] < dist) i++;
    const seg = cum[i] - cum[i - 1] || 1;
    const k = (dist - cum[i - 1]) / seg;
    return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * k, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * k];
  }

  /** Show a scene: visible ids, spotlight, flows, loop length, then reframe the camera. */
  setStep(step, visible, opts = {}) {
    for (const [id, ent] of this.ents) {
      const on = visible.has(id);
      ent.g.classList.toggle('is-hidden', !on);
      if (ent.pill) ent.pill.classList.toggle('is-hidden', !on);
    }
    const lit = new Set(step.spot || (step.add || []));
    for (const [id, spot] of this.spots) spot.classList.toggle('is-on', visible.has(id) && lit.has(id));
    for (const [id, link] of this.links) link.path.classList.toggle('is-hidden', !visible.has(id));

    this.layers.packets.textContent = '';
    this.layers.tags.textContent = '';
    this.layers.fx.textContent = '';
    this.packets = [];
    this.loop = step.loop || 4000;
    for (const flow of step.flows || []) {
      const count = flow.count || 1;
      for (let c = 0; c < count; c++) {
        const speed = flow.speed || 150;
        let t = (flow.at || 0) + c * (flow.gap || 240);
        const legs = [];
        for (const leg of flow.legs) {
          if (typeof leg === 'object') { t += leg.hold || 0; continue; }
          const rev = leg.startsWith('-');
          const link = this.links.get(rev ? leg.slice(1) : leg);
          if (!link) continue;
          const dur = (link.len / speed) * 1000;
          legs.push({ link, rev, t0: t, t1: t + dur, fired: false });
          t += dur;
        }
        const g = el('g', { class: `pkt pkt--${flow.kind || 'req'}` }, this.layers.packets);
        el('circle', { r: 5.6 }, g);
        const tag = c === 0 ? this.tr(flow.label) : null;
        let tg = null;
        if (tag) {
          const w = tag.length * 5.3 + 12;
          tg = el('g', { class: 'pkt-tag' }, this.layers.tags);
          el('rect', { x: f(-w / 2), y: -25, width: f(w), height: 14, rx: 7 }, tg);
          el('text', { x: 0, y: -15 }, tg).textContent = tag;
          tg.style.opacity = 0;
        }
        g.style.opacity = 0;
        this.packets.push({ g, tg, legs, end: t });
        this.loop = Math.max(this.loop, t + 600);
      }
    }
    this.last = { visible, view: step.view || null, hud: opts.hud || null };
    this.frame(opts.instant);
    this.restart();
  }

  /** Fit the camera on what is visible, and keep the info card off the objects. */
  frame(instant) {
    if (!this.last) return;
    const { visible, view, hud } = this.last;
    const rect = this.svg.getBoundingClientRect();
    const W = rect.width || 800, H = rect.height || 500;
    let box = null;
    const obstacles = [];
    // A scene can frame only part of the picture (`view`); the rest stays where it is.
    const framed = view ? new Set(view) : null;
    for (const id of visible) {
      const thing = this.things.get(id);
      if (!thing) continue;
      if (!framed || framed.has(id)) box = union(box, thing.box);
      obstacles.push(...thing.obstacles);
    }
    if (!box) return;
    const pad = 30;
    box = [box[0] - pad, box[1] - pad, box[2] + pad, box[3] + pad];
    const fit = (b) => {
      let w = Math.max(b[2] - b[0], MIN_VIEW), h = b[3] - b[1];
      const cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2;
      if (w / h < W / H) w = (h * W) / H; else h = (w * H) / W;
      return [cx - w / 2, cy - h / 2, w, h];
    };
    let vb = fit(box);
    this.hudAt = hud ? hud.at : null;
    if (hud && hud.w) {
      // Try the four corners (the chapter's choice first) and keep the one that
      // leaves the scene the largest while the card covers nothing.
      const tryCorner = (at) => {
        const left = at.includes('l'), bottom = at.includes('b');
        const b = box.slice();
        let v = fit(b);
        for (let i = 0; i < 40; i++) {
          const s = W / v[2];
          const hw = (hud.w + 18) / s, hh = (hud.h + 18) / s;
          const x = left ? v[0] : v[0] + v[2] - hw;
          const y = bottom ? v[1] + v[3] - hh : v[1];
          const r = [x, y, x + hw, y + hh];
          if (!obstacles.some((o) => hit(o, r))) return { at, v, clear: true };
          if (left) b[0] -= 14; else b[2] += 14;
          if (bottom) b[3] += 14; else b[1] -= 14;
          v = fit(b);
        }
        return { at, v, clear: false };
      };
      const order = [hud.at, ...['bl', 'tl', 'br', 'tr'].filter((c) => c !== hud.at)];
      let best = null;
      for (const at of order) {
        const res = tryCorner(at);
        if (!best || (res.clear && !best.clear) || (res.clear === best.clear && res.v[2] < best.v[2] - 1)) best = res;
      }
      vb = best.v;
      this.hudAt = best.at;
    }
    if (instant || !this.cam || this.reduced) {
      this.cam = vb;
      this.camAnim = null;
      this.svg.setAttribute('viewBox', vb.map(f).join(' '));
    } else {
      this.camAnim = { from: this.cam.slice(), to: vb, t0: performance.now(), dur: 850 };
    }
  }

  restart() {
    this.t0 = performance.now();
    this.prevT = 0;
    if (this.pausedAt !== null) this.pausedAt = this.t0;
    for (const p of this.packets) p.legs.forEach((l) => { l.fired = false; });
    this.draw(0);
  }

  setPaused(paused) {
    if (paused && this.pausedAt === null) this.pausedAt = performance.now();
    if (!paused && this.pausedAt !== null) {
      this.t0 += performance.now() - this.pausedAt;
      this.pausedAt = null;
    }
  }

  start() {
    const tick = (now) => {
      if (this.camAnim) {
        const a = this.camAnim;
        const k = Math.min(1, Math.max(0, (now - a.t0) / a.dur));
        const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
        this.cam = a.from.map((v, i) => v + (a.to[i] - v) * e);
        this.svg.setAttribute('viewBox', this.cam.map(f).join(' '));
        if (k >= 1) this.camAnim = null;
      }
      if (this.pausedAt === null) {
        const t = (now - this.t0) % this.loop;
        if (t < this.prevT) for (const p of this.packets) p.legs.forEach((l) => { l.fired = false; });
        this.draw(t);
        this.prevT = t;
      }
      this.raf = requestAnimationFrame(tick);
    };
    this.raf = requestAnimationFrame(tick);
  }

  stop() { if (this.raf) cancelAnimationFrame(this.raf); }

  draw(t) {
    for (const p of this.packets) {
      let shown = false;
      for (let i = 0; i < p.legs.length; i++) {
        const leg = p.legs[i];
        const next = p.legs[i + 1];
        if (t >= leg.t0 && t <= leg.t1) {
          const k = (t - leg.t0) / (leg.t1 - leg.t0);
          const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
          const pos = this.pointOn(leg.link, e * leg.link.len, leg.rev);
          p.g.setAttribute('transform', `translate(${f(pos[0])} ${f(pos[1])})`);
          p.g.classList.remove('is-held');
          shown = true;
        } else if (next && t > leg.t1 && t < next.t0) {
          const pos = this.pointOn(leg.link, leg.link.len, leg.rev);
          p.g.setAttribute('transform', `translate(${f(pos[0])} ${f(pos[1])})`);
          p.g.classList.add('is-held');
          shown = true;
        }
        if (!leg.fired && t > leg.t1) {
          leg.fired = true;
          // no late rings after a frame gap (hidden tab, slow frame)
          if (t - leg.t1 < 300) this.pop(this.pointOn(leg.link, leg.link.len, leg.rev), p.g.getAttribute('class'));
        }
      }
      p.g.style.opacity = shown ? 1 : 0;
      if (p.tg) {
        p.tg.style.opacity = shown ? 1 : 0;
        if (shown) p.tg.setAttribute('transform', p.g.getAttribute('transform'));
      }
    }
  }

  pop(pos, cls) {
    const kind = (cls.match(/pkt--(\w+)/) || [])[1] || 'req';
    const ring = el('circle', { cx: f(pos[0]), cy: f(pos[1]), r: 6, class: `fx-ring fx-ring--${kind}` }, this.layers.fx);
    ring.addEventListener('animationend', () => ring.remove());
    setTimeout(() => ring.remove(), 900);
  }
}

// ── Player (page wiring) ─────────────────────────────────────────────────────

const store = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* storage blocked */ } },
};

export class Player {
  constructor(root, chapters, parts, ui, site = {}) {
    this.root = root;
    this.site = site;
    this.chapters = chapters;
    this.parts = parts;
    this.ui = ui;
    this.q = (s) => root.querySelector(s);
    this.reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.paused = this.reduced;
    this.lang = store.get('explainer-lang') === 'fr' ? 'fr' : 'en';
    try { this.closed = new Set(JSON.parse(store.get('explainer-closed') || '[]')); } catch (e) { this.closed = new Set(); }
    this.tr = (v) => (v && typeof v === 'object' && !Array.isArray(v) && 'en' in v ? (v[this.lang] ?? v.en) : v);
    this.bind();
    this.setLogo();
    this.applyLang();
    window.addEventListener('hashchange', () => this.route());
    this.route();
  }

  /** Logo from site.json (light and dark files). Missing files: the name alone. */
  setLogo() {
    const logo = this.site.logo || {};
    const sep = this.q('.brand-sep');
    const pairs = [[this.q('.logo--light'), logo.light], [this.q('.logo--dark'), logo.dark || logo.light]];
    const drop = (img) => {
      img.remove();
      if (!this.root.querySelector('.brand-logo') && sep) sep.remove();
    };
    for (const [img, src] of pairs) {
      if (!img) continue;
      if (!src) { drop(img); continue; }
      img.alt = logo.alt || '';
      img.addEventListener('error', () => drop(img));
      img.src = src;
    }
  }

  /** Interface text, with {name} slots. */
  s(key, vars = {}) {
    const text = (this.ui[this.lang] || this.ui.en)[key] ?? this.ui.en[key] ?? key;
    return text.replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? ''));
  }

  bind() {
    this.q('[data-act=back]').addEventListener('click', () => this.go(this.stepIndex - 1));
    this.q('[data-act=next]').addEventListener('click', () => this.go(this.stepIndex + 1));
    this.q('[data-act=replay]').addEventListener('click', () => this.scene.restart());
    this.q('[data-act=pause]').addEventListener('click', () => this.togglePause());
    this.q('[data-act=theme]').addEventListener('click', (ev) => this.toggleTheme(ev.currentTarget));

    const langBtn = this.q('[data-act=lang]');
    const menu = this.q('.lang-menu');
    const closeMenu = () => { menu.hidden = true; langBtn.setAttribute('aria-expanded', 'false'); };
    langBtn.addEventListener('click', (ev) => {
      ev.stopPropagation();
      menu.hidden = !menu.hidden;
      langBtn.setAttribute('aria-expanded', String(!menu.hidden));
    });
    menu.addEventListener('click', (ev) => {
      const opt = ev.target.closest('[data-lang]');
      if (!opt) return;
      closeMenu();
      this.setLang(opt.dataset.lang);
    });
    document.addEventListener('click', (ev) => { if (!ev.target.closest('.lang')) closeMenu(); });

    this.q('.nav-tree').addEventListener('click', (ev) => {
      const head = ev.target.closest('.part-head');
      if (!head) return;
      const i = Number(head.dataset.part);
      if (this.closed.has(i)) this.closed.delete(i); else this.closed.add(i);
      store.set('explainer-closed', JSON.stringify([...this.closed]));
      this.renderNav();
    });

    document.addEventListener('keydown', (ev) => {
      if (ev.key === 'Escape') { closeMenu(); return; }
      if (ev.target.closest('input, textarea')) return;
      if (ev.key === 'ArrowRight') this.go(this.stepIndex + 1);
      else if (ev.key === 'ArrowLeft') this.go(this.stepIndex - 1);
      else if (ev.key === 'r' || ev.key === 'R') this.scene.restart();
      else if (ev.key === ' ' && !ev.target.closest('button, a')) { ev.preventDefault(); this.togglePause(); }
    });

    let timer = null;
    window.addEventListener('resize', () => {
      clearTimeout(timer);
      timer = setTimeout(() => { if (this.chapter) this.showStep(this.stepIndex, true); }, 150);
    });
  }

  // ── language and theme ──

  applyLang() {
    document.documentElement.lang = this.lang;
    this.q('.brand-name').textContent = this.tr(this.site.name) || '';
    this.q('.tag-class').textContent = this.tr(this.site.tag) || '';
    this.q('.tag-class').hidden = !this.site.tag;
    this.root.querySelectorAll('[data-i18n]').forEach((n) => { n.textContent = this.s(n.dataset.i18n); });
    this.q('.lang-code').textContent = this.lang.toUpperCase();
    this.q('[data-act=lang]').setAttribute('aria-label', this.s('langLabel'));
    this.q('.lang-opts').innerHTML = LANGS.map((l) => `
      <button class="lang-opt${l.code === this.lang ? ' is-on' : ''}" data-lang="${l.code}" role="menuitemradio" aria-checked="${l.code === this.lang}">
        <span class="lang-badge">${l.code === this.lang ? ico('check', 13) : l.code.toUpperCase()}</span>
        <span><b>${l.name}</b><small>${l.native}</small></span>
      </button>`).join('');
    this.q('.nav').setAttribute('aria-label', this.s('navLabel'));
    this.q('.stage-svg').setAttribute('aria-label', this.s('diagram'));
    this.q('.keys').innerHTML = `<kbd>&larr;</kbd> <kbd>&rarr;</kbd> ${this.s('keyScene')} · <kbd>R</kbd> ${this.s('keyReplay')} · <kbd>Space</kbd> ${this.s('keyPause')}`;
    this.q('[data-act=back]').innerHTML = `${ico('arrowL', 13)}<span>${this.s('back')}</span>`;
    this.q('[data-act=replay]').innerHTML = `${ico('replay', 13)}<span>${this.s('replay')}</span>`;
    this.renderPause();
    this.renderTheme();
  }

  setLang(lang) {
    if (lang === this.lang) return;
    this.lang = lang;
    store.set('explainer-lang', lang);
    this.applyLang();
    if (this.chapter) {
      const i = this.stepIndex;
      this.loadChapter(this.chapter);
      this.showStep(i, true);
    }
  }

  renderPause() {
    this.q('[data-act=pause]').innerHTML = `${ico(this.paused ? 'play' : 'pause', 13)}<span>${this.s(this.paused ? 'play' : 'pause')}</span>`;
  }

  renderTheme() {
    const dark = document.documentElement.dataset.theme === 'dark';
    const btn = this.q('[data-act=theme]');
    btn.innerHTML = ico(dark ? 'sun' : 'moon', 15);
    btn.setAttribute('aria-label', this.s('themeLabel'));
  }

  /** Switch theme with a circle that opens from the button. */
  toggleTheme(btn) {
    const html = document.documentElement;
    const next = html.dataset.theme === 'dark' ? 'light' : 'dark';
    const apply = () => {
      html.dataset.theme = next;
      store.set('explainer-theme', next);
      this.renderTheme();
    };
    if (!document.startViewTransition || this.reduced) { apply(); return; }
    const r = btn.getBoundingClientRect();
    const x = r.left + r.width / 2, y = r.top + r.height / 2;
    const rad = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
    html.style.setProperty('--vt-x', `${x}px`);
    html.style.setProperty('--vt-y', `${y}px`);
    html.style.setProperty('--vt-r', `${rad}px`);
    html.classList.add('theme-vt');
    const done = () => html.classList.remove('theme-vt');
    document.startViewTransition(apply).finished.then(done, done);
  }

  togglePause() {
    this.paused = !this.paused;
    this.scene.setPaused(this.paused);
    this.renderPause();
  }

  // ── routing ──

  route() {
    const m = location.hash.match(/^#\/([\w-]+)(?:\/(\d+))?/);
    const chapter = this.chapters.find((c) => c.id === (m && m[1])) || this.chapters[0];
    const step = Math.max(1, Math.min(chapter.steps.length, Number((m && m[2]) || 1)));
    const fresh = !this.chapter || this.chapter.id !== chapter.id;
    if (fresh) this.loadChapter(chapter);
    this.showStep(step - 1, fresh);
  }

  go(i) {
    const n = this.chapter.steps.length;
    if (i < 0) return;
    if (i >= n) {
      const next = this.chapters[this.chapters.indexOf(this.chapter) + 1];
      if (next) location.hash = `#/${next.id}/1`;
      return;
    }
    location.hash = `#/${this.chapter.id}/${i + 1}`;
  }

  // ── rendering ──

  loadChapter(chapter) {
    const { tr } = this;
    this.chapter = chapter;
    if (this.scene) this.scene.stop();
    this.scene = new Scene(this.q('.stage-svg'), chapter, tr, this.reduced);
    this.scene.setPaused(this.paused);
    this.scene.start();
    const part = this.parts.find((p) => p.items.some((it) => it.id === chapter.id));
    const idx = part ? part.items.findIndex((it) => it.id === chapter.id) : 0;
    this.q('.crumb').textContent = part
      ? `${tr(part.title)} / ${this.s('chapter', { i: idx + 1, n: part.items.length })}`
      : '';
    const status = this.q('.status');
    status.hidden = !chapter.status;
    status.textContent = chapter.status ? tr(chapter.status) : '';
    this.q('.chapter-title').textContent = tr(chapter.title);
    this.q('.chapter-sub').textContent = tr(chapter.sub);
    this.q('.source').textContent = this.s('source', { t: tr(chapter.source) });
    this.q('.points-list').innerHTML = chapter.points.map((t, i) => `<li data-i="${i}"><span class="box"></span>${tr(t)}</li>`).join('');
    this.q('.stepbar').innerHTML = chapter.steps.map((s, i) =>
      `<button class="dot" data-i="${i}"><span class="n">${i + 1}</span><span class="t">${tr(s.short)}</span></button>`).join('');
    this.q('.stepbar').querySelectorAll('.dot').forEach((b) => b.addEventListener('click', () => this.go(Number(b.dataset.i))));
    this.q('.legend').innerHTML = (chapter.legend || []).map(([k, t]) => `<span class="lg"><i class="lg-dot lg-dot--${k}"></i>${tr(t)}</span>`).join('');
    document.title = `${tr(chapter.title)} · ${tr(this.site.name) || 'Explainer'}`;
    this.renderNav();
  }

  renderNav() {
    const { tr } = this;
    const total = this.parts.reduce((n, p) => n + p.items.length, 0);
    const ready = this.chapters.length;
    this.q('.nav-count').textContent = this.s('chapters', { n: total });
    this.q('.nav-tree').innerHTML = this.parts.map((part, pi) => {
      const open = !this.closed.has(pi);
      const built = part.items.filter((it) => this.chapters.some((c) => c.id === it.id)).length;
      const items = part.items.map((it) => {
        const isBuilt = this.chapters.some((c) => c.id === it.id);
        const cur = isBuilt && it.id === this.chapter.id;
        return isBuilt
          ? `<a class="leaf${cur ? ' is-current' : ''}" href="#/${it.id}/1"${cur ? ' aria-current="page"' : ''}>${ico('doc', 13)}<span>${tr(it.title)}</span></a>`
          : `<span class="leaf is-soon">${ico('clock', 13)}<span>${tr(it.title)}</span><em>${this.s('soon')}</em></span>`;
      }).join('');
      return `<div class="part${open ? ' is-open' : ''}">
        <button class="part-head" data-part="${pi}" aria-expanded="${open}">
          <span class="chev">${ico('chev', 12)}</span><span class="fold fold--${part.tone}">${ico('folder', 15)}</span>
          <span class="part-title">${tr(part.title)}</span><span class="part-count">${built}/${part.items.length}</span>
        </button>
        <div class="part-items"${open ? '' : ' hidden'}>${items}</div>
      </div>`;
    }).join('');
    this.q('.nav-foot').innerHTML = `<span>${this.s('ready')}</span><span class="bar"><i style="width:${(ready / total) * 100}%"></i></span><b>${ready} / ${total}</b>`;
  }

  showStep(i, instant = false) {
    const { chapter, tr } = this;
    this.stepIndex = i;
    const step = chapter.steps[i];
    const n = chapter.steps.length;
    const visible = new Set();
    const stats = {};
    for (let k = 0; k <= i; k++) {
      (chapter.steps[k].add || []).forEach((id) => visible.add(id));
      (chapter.steps[k].remove || []).forEach((id) => visible.delete(id));
      Object.assign(stats, chapter.steps[k].stats || {});
    }

    this.q('.step-count').textContent = this.s('scene', { i: i + 1, n });
    this.q('.step-tag').textContent = tr(step.tag);
    this.q('.step-title').textContent = tr(step.title);
    this.q('.step-body').innerHTML = step.body.map((p) => `<p>${tr(p)}</p>`).join('');
    const note = this.q('.note');
    note.hidden = !step.note;
    if (step.note) note.querySelector('.note-text').textContent = tr(step.note);
    this.q('.fresh').innerHTML = (step.fresh || []).map((c) => `<li>${tr(c)}</li>`).join('');
    this.q('.fresh-wrap').hidden = !(step.fresh && step.fresh.length);

    // Info card on the stage: a plain title, one line of context, then the facts.
    const hud = this.q('.hud');
    const card = step.card;
    hud.hidden = !card;
    let hudBox = null;
    if (card) {
      const at = card.at || 'bl';
      hud.className = `hud hud--${at}${card.wide ? ' hud--wide' : ''}`;
      // A row is [label, value, tone?]; a row with one item is a full-width quote.
      hud.innerHTML = `<div class="hud-head"><span class="hud-ico">${ico(card.icon || 'info', 13)}</span>`
        + `<div><div class="hud-title">${tr(card.title)}</div>${card.caption ? `<div class="hud-cap">${tr(card.caption)}</div>` : ''}</div></div>`
        + card.rows.map(([k, v, tone]) => (v === undefined
          ? `<div class="hud-row hud-row--one">${tr(k)}</div>`
          : `<div class="hud-row${tone ? ` hud-row--${tone}` : ''}"><span>${tr(k)}</span><b>${tr(v)}</b></div>`)).join('');
      if (getComputedStyle(hud).position === 'absolute') hudBox = { w: hud.offsetWidth, h: hud.offsetHeight, at };
    }

    this.q('.stats').innerHTML = chapter.stats.map((s) => {
      const v = stats[s.id];
      const fresh = (step.stats || {})[s.id] !== undefined;
      return `<div class="stat${v === undefined ? ' is-empty' : ''}${fresh ? ' is-fresh' : ''}"><span>${tr(s.label)}</span><b>${v === undefined ? '·' : tr(v)}</b></div>`;
    }).join('');

    this.scene.setStep(step, visible, { hud: hudBox, instant });
    if (hudBox && this.scene.hudAt) hud.className = `hud hud--${this.scene.hudAt}${card.wide ? ' hud--wide' : ''}`;

    this.q('.stepbar').querySelectorAll('.dot').forEach((b, k) => {
      b.classList.toggle('is-done', k < i);
      b.classList.toggle('is-current', k === i);
      if (k === i) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
    });
    // long chapters: keep the current scene visible inside the bar, without moving the page
    const bar = this.q('.stepbar');
    const cur = bar.children[i];
    if (cur && bar.scrollWidth > bar.clientWidth) bar.scrollLeft = cur.offsetLeft - bar.clientWidth / 2 + cur.offsetWidth / 2;
    this.q('.points-list').querySelectorAll('li').forEach((li, k) => {
      li.classList.toggle('is-done', (chapter.pointsAt[k] || 99) <= i + 1);
    });
    const last = i === n - 1;
    const nextChapter = this.chapters[this.chapters.indexOf(chapter) + 1];
    const nextBtn = this.q('[data-act=next]');
    nextBtn.querySelector('.lbl').textContent = last
      ? (nextChapter ? this.s('nextChapter', { t: tr(nextChapter.title) }) : this.s('end'))
      : this.s('next', { t: tr(chapter.steps[i + 1].short) });
    nextBtn.disabled = last && !nextChapter;
    this.q('[data-act=back]').disabled = i === 0;
    this.q('.step-count-bar').textContent = this.s('sceneOf', { i: i + 1, n });
  }
}
