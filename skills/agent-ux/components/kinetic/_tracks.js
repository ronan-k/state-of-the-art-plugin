// Lapcount's timeline: the sentence as a recording. Pure (no DOM), so tests can check it in node.
// take() lays the words out in time; tracks() draws the ruler, the voice and one lane for each kind of action.
// Everything is placed in % of the timeline's width, so it holds at any size.

/** The voice fills this much of the timeline; the rest is where the actions run. */
export const REC = 70;
/** Where the playhead stops until you approve. */
export const MARKER = 88;
const MS = 38; // per letter

const r2 = (n) => Math.round(n * 100) / 100;
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const hash = (n) => { const h = Math.sin(n * 127.1) * 43758.5453; return h - Math.floor(h); };

/** When each word is said: [{ x, w, role, text }] (x and w in %) and the length of the recording in ms. */
export function take(toks, roles = []) {
  const len = (t) => Math.max(3, (t.text + (t.tail || '')).length);
  const total = toks.reduce((n, t) => n + len(t) + 1, 0) || 1;
  let at = 0;
  let k = 0;
  const segs = toks.map((t) => {
    const seg = { x: r2((at / total) * REC), w: r2((len(t) / total) * REC), role: t.key ? roles[k++] : '', text: t.text };
    at += len(t) + 1;
    return seg;
  });
  return { segs, ms: total * MS };
}

/** The voice of one word as bars: loudness swells with the syllables, and a key word is said louder. */
function bars(seg, i) {
  const n = Math.max(3, Math.round((seg.w * 10) / 4.2));
  let d = '';
  for (let j = 0; j < n; j++) {
    const u = (j + 0.5) / n;
    const swell = Math.sin(Math.PI * u) ** 0.5 * (0.42 + 0.58 * Math.abs(Math.sin(u * Math.max(2, seg.text.length / 2.4) * Math.PI * 0.5 + 0.7)));
    const h = Math.max(1.5, 46 * swell * (seg.role ? 1 : 0.5) * (0.55 + 0.45 * hash(i * 40 + j)));
    const x = r2(seg.x * 10 + (j + 0.5) * 4.2);
    d += `M${x} ${r2(50 - h)}V${r2(50 + h)}`;
  }
  return d;
}

const LANES = [['read', 'Look up'], ['write', 'Change'], ['costly', 'Needs your OK']];

/** The timeline as markup. `tiers` maps a role to its kind of action. */
export function tracks(toks, roles, tiers) {
  const { segs, ms } = take(toks, roles);
  const keys = segs.filter((s) => s.role);
  const second = (REC * 1000) / ms;
  const nums = Array.from({ length: Math.floor(100 / second) + 1 }, (_, i) => `<i style="left:${r2(i * second)}%">${i}</i>`).join('');
  const lane = ([tier, label]) => {
    const mine = keys.filter((s) => tiers[s.role] === tier);
    const clips = mine.map((s) => `<span class="lc-clip" data-take="${s.role}" style="left:${s.x}%;width:${s.w}%">${esc(s.text)}</span>`).join('');
    return `<div class="lc-lane" data-tier="${tier}"><span class="lc-h"><b>${label}</b><small>${mine.length}</small></span><div class="lc-row">${clips}</div></div>`;
  };
  const cuts = segs.map((s, i) => (s.role ? `<path class="lc-cut" data-cut="${s.role}" data-tier="${tiers[s.role]}" d="${bars(s, i)}"/>` : '')).join('');
  return `<div class="lc-tracks" aria-hidden="true" data-ms="${ms}">
    <div class="lc-ruler"><span class="lc-h">Seconds</span><div class="lc-row" style="--sec:${r2(second)}%">${nums}</div></div>
    <div class="lc-lane lc-voice"><span class="lc-h"><b>Your voice</b><small>${(ms / 1000).toFixed(1)} s</small></span><div class="lc-row">
      <svg class="lc-wave" viewBox="0 0 1000 100" preserveAspectRatio="none"><path d="${segs.map(bars).join('')}"/>${cuts}</svg></div></div>
    ${LANES.map(lane).join('')}
    <div class="lc-over"><span class="lc-marker" style="left:${MARKER}%"><b>Your OK</b></span><div class="lc-head"><i></i><i class="amber"></i></div></div>
  </div>`;
}

/** "00:03.42": what the counter reads with the playhead at `pct` % of the timeline. */
export function clock(pct, ms) {
  const c = Math.max(0, Math.round(((pct / REC) * ms) / 10));
  const two = (n) => String(n).padStart(2, '0');
  return `${two(Math.floor(c / 6000))}:${two(Math.floor(c / 100) % 60)}.${two(c % 100)}`;
}

/** The way from a lane to a target, in right angles only. Beside it: along, up or down the gutter, in. Below it: along, then down. */
export function rails(from, b, gutter) {
  return b.left > gutter
    ? [{ x: from.x, y: from.y }, { x: gutter, y: from.y }, { x: gutter, y: b.y }, { x: b.x, y: b.y }]
    : [{ x: from.x, y: from.y }, { x: b.x, y: from.y }, { x: b.x, y: b.y }];
}

/** Keyframe offsets and duration of a path walked at one constant speed (px per ms). */
export function atOneSpeed(points, speed) {
  const cum = [0];
  for (let i = 1; i < points.length; i++) cum.push(cum[i - 1] + Math.hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y));
  const all = cum.at(-1) || 1;
  return { offsets: cum.map((d) => d / all), ms: Math.max(1, Math.round(all / speed)) };
}

/** The window: a toolbar with the counter, the sentence, the timeline, the phone in a side panel. Then the phone's own layout. */
export const windowCss = `
    .stage[data-world="lapcount"] { grid-template: "bar bar" 58px "say side" auto "tracks side" auto "foot side" minmax(0, 1fr) / minmax(0, 1fr) auto;
      gap: 0; padding: 0; align-items: stretch; background: var(--vg-surface); border: 1px solid var(--vg-line-strong); border-radius: 11px; }
    [data-world="lapcount"] .left { display: contents; }
    .lc-bar { grid-area: bar; display: grid; place-items: center; border-bottom: 1px solid var(--vg-line-strong); background: var(--vg-surface-2); }
    .lc-clock { padding: 8px 18px 7px; border-radius: 6px; font: 500 21px / 1 var(--vg-font-mono); letter-spacing: 0.02em; color: var(--vg-fg); background: var(--vg-bg); box-shadow: inset 0 1px 3px rgb(0 0 0 / 0.35), 0 0 0 1px var(--vg-line); }
    .lc-side { grid-area: side; background: var(--vg-surface-2); border-left: 1px solid var(--vg-line-strong); }
    [data-world="lapcount"] .listen { grid-area: bar; align-self: center; justify-self: start; padding-left: 16px; gap: 12px; }
    [data-world="lapcount"] .listen .mood { border-radius: 4px; }
    [data-world="lapcount"] .orb { width: 34px; height: 34px; background: var(--vg-surface); box-shadow: inset 0 0 0 2px var(--vg-fg-2), inset 0 0 0 5px var(--vg-surface), inset 0 0 0 17px var(--vg-fail); }
    [data-world="lapcount"] .orb svg { display: none; }
    [data-world="lapcount"] .orb .ring { border-color: var(--vg-fail); }
    [data-world="lapcount"] .controls { grid-area: bar; align-self: center; justify-self: end; padding-right: 16px; }
    [data-world="lapcount"] .utterance { grid-area: say; align-self: center; padding: 34px 40px 32px; max-width: 21ch; font-size: clamp(30px, 3.9cqi, 52px); line-height: 1.34; letter-spacing: -0.015em; }
    [data-world="lapcount"] .tok .w { padding: 0 0.14em 0 0.24em; margin-left: -0.06em; isolation: isolate; }
    [data-world="lapcount"] .tok .mark { z-index: -1; top: 0.1em; bottom: 0.04em; height: auto; border-radius: 3px; background: var(--tc-soft); border-left: 0.1em solid var(--tc); }
    .lc-tracks { grid-area: tracks; position: relative; --head: 150px; border: solid var(--vg-line-strong); border-width: 1px 0; background: var(--vg-bg); }
    .lc-ruler, .lc-lane { display: grid; grid-template-columns: var(--head) minmax(0, 1fr); }
    .lc-ruler { height: 30px; background: var(--vg-surface-2); border-bottom: 1px solid var(--vg-line-strong); color: var(--vg-fg-3); }
    .lc-ruler .lc-h { font-size: 11.5px; }
    .lc-ruler .lc-row { background: repeating-linear-gradient(90deg, var(--vg-line-strong) 0 1px, transparent 1px calc(var(--sec) / 10)) 0 100% / 100% 6px no-repeat; overflow: hidden; }
    .lc-ruler i { position: absolute; top: 0; bottom: 0; padding: 6px 0 0 5px; border-left: 1px solid var(--vg-line-strong); font: 500 11px / 1 var(--vg-font-mono); }
    .lc-row { position: relative; min-width: 0; }
    .lc-h { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 0 12px 0 16px; border-right: 1px solid var(--vg-line-strong); background: var(--vg-surface-2); font-size: 12.5px; white-space: nowrap; }
    .lc-h b { font-weight: 600; color: var(--vg-fg); }
    .lc-h small { font: 500 11px / 1 var(--vg-font-mono); color: var(--vg-fg-3); }
    .lc-lane { height: 66px; border-bottom: 1px solid var(--vg-line); }
    .lc-lane[data-tier="costly"] { border-bottom: 0; }
    .lc-lane .lc-row { background: repeating-linear-gradient(90deg, var(--vg-line) 0 1px, transparent 1px 10%); }
    .lc-lane[data-tier="read"], .lc-cut[data-tier="read"] { --tc: var(--vg-read); --tc-soft: var(--vg-read-soft); }
    .lc-lane[data-tier="write"], .lc-cut[data-tier="write"] { --tc: var(--vg-write); --tc-soft: var(--vg-write-soft); }
    .lc-lane[data-tier="costly"], .lc-cut[data-tier="costly"] { --tc: var(--vg-costly); --tc-soft: var(--vg-costly-soft); }
    .lc-lane[data-tier] .lc-h { box-shadow: inset 5px 0 0 var(--tc); }
    .lc-voice { height: 148px; }
    .lc-wave { position: absolute; left: 0; top: 9px; width: 100%; height: calc(100% - 18px); clip-path: inset(0 100% 0 0); }
    .lc-wave path { fill: none; stroke: var(--vg-fg-3); stroke-width: 2.3; }
    .lc-wave .lc-cut { stroke: var(--tc); stroke-width: 3; opacity: 0; }
    .lc-clip { position: absolute; top: 14px; bottom: 14px; min-width: max-content; box-sizing: border-box; overflow: hidden; padding: 0 8px 0 7px; border-radius: 4px; opacity: 0; white-space: nowrap;
      display: flex; align-items: center; font: 600 13px / 1 var(--vg-font-sans); color: var(--tc); background: var(--tc-soft); border: 1px solid var(--tc); border-left-width: 4px; }
    .lc-over { position: absolute; top: 0; bottom: 0; left: var(--head); right: 0; overflow: hidden; pointer-events: none; }
    .lc-head { position: absolute; inset: 0; transform: translateX(0); }
    .lc-head i { position: absolute; left: 0; top: 0; bottom: 0; width: 2px; background: var(--vg-ink); }
    .lc-head .amber { background: var(--vg-costly); opacity: 0; }
    .lc-marker { position: absolute; bottom: 0; height: 66px; border-left: 2px dashed var(--vg-costly); opacity: 0; }
    .lc-marker b { position: absolute; left: 2px; bottom: 0; padding: 4px 7px; font: 600 11px / 1 var(--vg-font-sans); white-space: nowrap; color: var(--vg-bg); background: var(--vg-costly); border-radius: 0 3px 0 0; }
    [data-world="lapcount"] .chapters { grid-area: foot; align-self: end; max-width: none; gap: 0; }
    [data-world="lapcount"] .chapters li { padding-bottom: 16px; font-size: 12.5px; border-left: 1px solid var(--vg-line); }
    [data-world="lapcount"] .chapters li:first-child { border-left: 0; }
    [data-world="lapcount"] .chapters li > :not(.bar) { padding: 0 8px 0 14px; }
    [data-world="lapcount"] .chapters .bar { border-radius: 0; margin-bottom: 8px; }
    [data-world="lapcount"] .phone { grid-area: side; align-self: center; margin: 26px 34px; }

    /* Its phone: a results sheet. Rows ruled like a table, small graphs instead of initials, a ruler on every panel. */
    [data-world="lapcount"] .screen { background: var(--vg-bg); }
    [data-world="lapcount"] .app { gap: var(--vg-s-3); padding-top: var(--vg-s-3); }
    [data-world="lapcount"] .brandbar, [data-world="lapcount"] .sheet::before, [data-world="lapcount"] .receipt::before {
      background: repeating-linear-gradient(90deg, var(--vg-line-strong) 0 1px, transparent 1px 60px) 0 100% / 100% 10px no-repeat, repeating-linear-gradient(90deg, var(--vg-line-strong) 0 1px, transparent 1px 12px) 0 100% / 100% 5px no-repeat, var(--vg-surface-2); }
    [data-world="lapcount"] .brandbar { margin: 0 calc(var(--vg-s-5) * -1); padding: 9px var(--vg-s-5) 17px; border: solid var(--vg-line-strong); border-width: 1px 0; }
    [data-world="lapcount"] .app h3 { font-size: 22px; margin-top: 10px; }
    [data-world="lapcount"] .items { gap: 0; margin: 6px calc(var(--vg-s-5) * -1) 0; border-top: 1px solid var(--vg-line-strong); }
    [data-world="lapcount"] .item { grid-template-columns: 62px 1fr auto; gap: 12px; padding: 11px var(--vg-s-5); border: 0; border-bottom: 1px solid var(--vg-line); border-radius: 0; background: var(--vg-surface); }
    [data-world="lapcount"] .item .ic { position: relative; width: 62px; height: 34px; border-radius: 0; font-size: 0; background: var(--vg-fg-3); }
    [data-world="lapcount"] .item:nth-child(1) .ic { --b: linear-gradient(var(--vg-fg-3), var(--vg-fg-3)); background: var(--b) 0 100% / 5px 55%, var(--b) 8px 100% / 5px 62%, var(--b) 16px 100% / 5px 58%, var(--b) 24px 100% / 5px 70%, var(--b) 32px 100% / 5px 66%, var(--b) 40px 100% / 5px 74%, var(--b) 56px 100% / 5px 92%; background-repeat: no-repeat; }
    [data-world="lapcount"] .item:nth-child(1) .ic::before { content: ''; position: absolute; left: 47px; bottom: 0; width: 7px; height: 28px; box-sizing: border-box; border: 1.5px dashed var(--vg-costly); border-bottom: 0; }
    [data-world="lapcount"] .item:nth-child(2) .ic { clip-path: polygon(0 60%, 14% 42%, 30% 52%, 46% 22%, 62% 34%, 80% 8%, 100% 20%, 100% 100%, 0 100%); }
    [data-world="lapcount"] .item:nth-child(3) .ic { clip-path: polygon(0 100%, 0 80%, 18% 80%, 18% 62%, 36% 62%, 36% 70%, 54% 70%, 54% 40%, 72% 40%, 72% 26%, 100% 26%, 100% 100%); }
    [data-world="lapcount"] .item .found { inset: 0; border-radius: 0; border: 0; box-shadow: inset 5px 0 0 var(--vg-read), inset 0 0 0 1.5px var(--vg-read); }
    .stage[data-world="lapcount"] { --stick-from: none; --stick: none; --shake: 0; }
    [data-world="lapcount"] .sticker { transform: none; top: 9px; right: 78px; padding: 5px 7px; border-radius: 3px; box-shadow: none; font: 600 11.5px / 1 var(--vg-font-sans); letter-spacing: 0; text-transform: none; color: var(--vg-bg); }
    [data-world="lapcount"] .total { margin: calc(var(--vg-s-3) * -1) calc(var(--vg-s-5) * -1) 0; padding: 9px var(--vg-s-5); background: var(--vg-surface-2); border-bottom: 1px solid var(--vg-line-strong); }
    [data-world="lapcount"] .total b { font-size: 14px; }
    [data-world="lapcount"] .courier { margin-top: 10px; grid-template-columns: 1fr auto; border: 1px solid var(--vg-line-strong); border-left: 5px solid var(--vg-costly); border-radius: 4px; background: var(--vg-surface); }
    [data-world="lapcount"] .courier :is(.av, svg) { display: none; }
    [data-world="lapcount"] .courier::after { content: ''; width: 72px; height: 24px; background: linear-gradient(var(--vg-costly), var(--vg-costly)) 60% 0 / 2px 100% no-repeat, repeating-linear-gradient(90deg, var(--vg-line-strong) 0 1px, transparent 1px 8px) 0 100% / 100% 8px no-repeat; }
    [data-world="lapcount"] :is(.greet p, .greet .gav, .hints .chip, .ask, .card, .undo, .switch) { border-radius: 5px; }
    [data-world="lapcount"] :is(.ask .mic, .switch .knob, .gate span, .slot.empty::before) { border-radius: 3px; }
    [data-world="lapcount"] .slot.empty::before { text-transform: none; letter-spacing: 0; border-radius: 3px; }
    [data-world="lapcount"] :is(.sheet, .receipt) { padding-top: 38px; border-radius: 8px 8px 30px 30px; border-color: var(--vg-line-strong); overflow: hidden; }
    [data-world="lapcount"] :is(.sheet, .receipt)::before { content: ''; position: absolute; left: 0; right: 0; top: 0; height: 22px; border-bottom: 1px solid var(--vg-line-strong); }
    [data-world="lapcount"] .sheet .grab { display: none; }
    [data-world="lapcount"] :is(.amount, .receipt .big) { font: 500 34px / 1 var(--vg-font-mono); letter-spacing: -0.04em; }
    [data-world="lapcount"] :is(.gate span, .hold .lbl.done) { color: var(--vg-bg); }
    [data-world="lapcount"] .stamp { top: 42px; right: 16px; width: auto; height: auto; padding: 9px 12px 14px; border: 1px solid var(--vg-ok); border-left-width: 5px; border-radius: 3px; font: 600 14px / 1 var(--vg-font-mono); letter-spacing: -0.02em; text-transform: none;
      background: repeating-linear-gradient(90deg, var(--vg-ok) 0 1px, transparent 1px 8px) 0 100% / 100% 6px no-repeat, var(--vg-ok-soft); }
    .static .lc-wave { clip-path: none; }
    .static :is(.lc-clip, .lc-wave .lc-cut, .lc-marker) { opacity: 1; }
    .static .lc-head { transform: translateX(99.6%); }
    [data-world="lapcount"].static .stamp { transform: none; }
`;

/** The same window in a narrow column: lane names give way to their colour, the phone goes under the timeline. */
export const windowNarrowCss = `
    @container (max-width: 1080px) {
      .lc-tracks { --head: 34px; }
      .lc-h { padding: 0 0 0 12px; }
      .lc-tracks :is(.lc-h b, .lc-ruler .lc-h), .lc-voice small { font-size: 0; }
      .lc-lane[data-tier] small { font-size: 12px; }
      .lc-clip { font-size: 12px; padding: 0 5px; }
      [data-world="lapcount"] .phone { margin: 20px; }
      .stage[data-world="lapcount"] { padding: 0; gap: 0; }
      .stage[data-world="lapcount"] .utterance { padding: 24px 24px 22px; font-size: clamp(26px, 4.4cqi, 40px); }
      [data-world="lapcount"] .chapters .l { font-size: 11.5px; }
    }
    @container (max-width: 680px) {
      .stage[data-world="lapcount"] { grid-template: "bar" 46px "say" auto "tracks" auto "foot" auto "side" auto / minmax(0, 1fr); justify-items: stretch; }
      .lc-bar { justify-items: end; padding-right: 88px; }
      .lc-clock { padding: 6px 9px 5px; font-size: 14px; }
      [data-world="lapcount"] .listen { display: flex; padding-left: 10px; gap: 8px; }
      [data-world="lapcount"] .listen .mood { display: none; }
      [data-world="lapcount"] .listen .caps { font-size: 11.5px; }
      [data-world="lapcount"] .orb { width: 26px; height: 26px; box-shadow: inset 0 0 0 2px var(--vg-fg-2), inset 0 0 0 4px var(--vg-surface), inset 0 0 0 13px var(--vg-fail); }
      [data-world="lapcount"] .controls { position: static; padding-right: 8px; }
      .stage[data-world="lapcount"] .utterance { padding: 12px 14px; max-width: none; font-size: clamp(21px, 6.2cqi, 34px); line-height: 1.3; }
      .lc-tracks { --head: 26px; }
      .lc-h { padding-left: 10px; }
      .lc-ruler { height: 20px; }
      .lc-ruler i { padding-top: 3px; font-size: 10px; }
      .lc-voice { height: 50px; }
      .lc-wave { top: 4px; height: calc(100% - 8px); }
      .lc-lane[data-tier] { height: 25px; }
      .lc-clip { top: 3px; bottom: 3px; min-width: 0; padding: 0; font-size: 0; }
      .lc-marker { height: 25px; }
      .lc-marker b { display: none; }
      .static .lc-bar { padding-right: 10px; }
      .layer .lc-go { height: 21px; padding: 0 7px; font-size: 12px; }
      [data-world="lapcount"] .chapters { height: 30px; padding: 0; }
      [data-world="lapcount"] .chapters li { padding: 0; border: 0; }
      [data-world="lapcount"] .chapters li.on span.l { left: 14px; bottom: 5px; padding: 0; font-size: 12px; }
      .lc-side { border: 0; border-top: 1px solid var(--vg-line-strong); }
      [data-world="lapcount"] .phone { justify-self: center; margin: 14px 0 18px; }
    }
`;
