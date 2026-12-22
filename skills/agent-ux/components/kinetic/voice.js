// <vg-kinetic-voice>: the voice-mode twin of <vg-kinetic-scene>. Your words become action, spoken.
//
// The customer speaks and a waveform in the brand's character listens. Each word condenses out of the
// sound: the bars collapse into its letters as it is heard. The key words then detach and fly into a
// compact action stack (find, change, pay, notify), each brand moving them its own way (choreo.js).
// The costly action waits: the agent says it back, the orb pulses for a "yes", and there is a big
// hold-to-approve button; left untouched, a spoken "yes" arrives by itself. A spoken receipt follows,
// and Undo rewinds everything. No microphone: everything is scripted.
//
//   <vg-kinetic-voice></vg-kinetic-voice>                         autoplay, loops
//   <vg-kinetic-voice mood="annoyed" usecase="reorder">           mood and use case, as in the scene
//
// Brand from the nearest [data-vg-brand]. Reduced motion, or <html class="still">, shows the finished frame.
//
// The pure helpers at the top are DOM-free so tests/kinetic-voice.test.mjs can run them in node;
// the element itself is defined only in a browser.
import { tokenize } from './_path.js';
import { worldFor } from './worlds.js';
import { MOODS, moodWorld, moodMotion, keyWords } from './moods.js';
import { choreo, choreoCss } from './choreo.js';
import { applyCase } from './cases.js';

/* ---------------- pure helpers ---------------- */

export const ROLE_TIER = { item: 'read', defect: 'write', action: 'costly', amount: 'write', notify: 'write' };

/** How each mood sounds: loudness, syllable length (ms), gaps, pauses at punctuation, roughness, idle breath. */
export const VOICE = {
  relaxed: { energy: 0.72, syllable: 170, gap: 70, pause: 260, jitter: 0.16, breath: 0.07 },
  hurried: { energy: 0.9, syllable: 108, gap: 26, pause: 110, jitter: 0.3, breath: 0.09 },
  letdown: { energy: 0.44, syllable: 240, gap: 120, pause: 420, jitter: 0.06, breath: 0.05 },
  annoyed: { energy: 1, syllable: 124, gap: 36, pause: 190, jitter: 0.7, breath: 0.08 },
};

/** How each brand's ear draws a voice, on top of the mood. quant: level steps (0 = smooth); smooth: easing between frames. */
const BRAND_VOICE = {
  base: { energy: 1, tempo: 1, quant: 0, smooth: 0.55 },
  bonk: { energy: 1.1, tempo: 0.95, quant: 0, smooth: 0.3 },
  orvelle: { energy: 0.85, tempo: 1.12, quant: 0, smooth: 0.72 },
  segfault: { energy: 1, tempo: 1, quant: 8, smooth: 0 },
  overprint: { energy: 1, tempo: 1, quant: 0, smooth: 0.45 },
  fern: { energy: 0.8, tempo: 1.1, quant: 0, smooth: 0.8 },
  wobble: { energy: 1.05, tempo: 1, quant: 0, smooth: 0.4 },
  atlas: { energy: 0.95, tempo: 0.95, quant: 0, smooth: 0.5 },
  lapcount: { energy: 1, tempo: 0.98, quant: 0, smooth: 0.15 },
};

/** The voice for a mood in a brand. Unknown ids fall back to relaxed and base. */
export function voiceProfile(mood, brand) {
  const m = VOICE[mood] || VOICE.relaxed;
  const b = BRAND_VOICE[brand] || BRAND_VOICE.base;
  return {
    energy: Math.min(1, m.energy * b.energy),
    syllable: Math.round(m.syllable * b.tempo),
    gap: Math.round(m.gap * b.tempo),
    pause: Math.round(m.pause * b.tempo),
    jitter: m.jitter,
    breath: m.breath,
    quant: b.quant,
    smooth: b.smooth,
  };
}

/** Rough syllable count: groups of vowels, at least one. Digits count as one syllable each group. */
export function syllables(word = '') {
  const w = String(word).toLowerCase();
  const groups = w.match(/[aeiouyàâäéèêëîïôöùûü]+|\d+/g) || [];
  return Math.max(1, groups.length);
}

/** The sentence as spoken tokens: punctuation hugs the word before it (so a line never starts with a comma). */
export function speechTokens(sentence) {
  const toks = [];
  for (const t of tokenize(sentence)) {
    const m = !t.key && toks.length && t.text.match(/^([.,!?;:…]+)(.*)$/);
    if (m) {
      toks.at(-1).tail = (toks.at(-1).tail || '') + m[1];
      if (m[2]) toks.push({ text: m[2], key: false, tail: '' });
    } else toks.push({ text: t.text, key: t.key, tail: '' });
  }
  return toks;
}

/** When each token is heard: [{ start, dur }] in ms, plus the total. Longer words take longer; punctuation pauses. */
export function wordTimeline(tokens, prof) {
  let t = 0;
  const words = tokens.map((tk) => {
    const n = tk.text.split(/\s+/).reduce((s, w) => s + syllables(w), 0);
    const dur = Math.max(150, n * prof.syllable);
    const at = { start: t, dur };
    t += dur + prof.gap + (/[.,!?;:…]$/.test(tk.text + (tk.tail || '')) ? prof.pause : 0);
    return at;
  });
  return { words, total: t };
}

const hash = (i, k) => { const h = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return h - Math.floor(h); };

/**
 * Level 0..1 of bar i of n (0 = next to the orb, n-1 = outer edge) at time t (ms).
 * mode: idle (breathing), user / agent / yes (speech), wait (a ripple going out, listening for "yes"), rewind.
 * Deterministic: the same inputs always draw the same frame.
 */
export function barLevel(i, n, t, prof, mode = 'idle') {
  const d = n > 1 ? i / (n - 1) : 0;
  const fall = Math.exp(-(d * d) / 0.34);
  let v;
  if (mode === 'user' || mode === 'agent' || mode === 'yes') {
    const syl = Math.abs(Math.sin((Math.PI * t) / prof.syllable)) ** 0.7;
    const wob = 0.5 + 0.5 * Math.sin(t * 0.0021 + i * 0.9) * Math.sin(t * 0.0013 + i * 0.37 + 1.7);
    const rough = mode === 'agent' ? prof.jitter * 0.25 : prof.jitter;
    const energy = mode === 'agent' ? 0.62 : mode === 'yes' ? 1 : prof.energy;
    v = energy * fall * (0.3 + 0.7 * syl) * (0.5 + 0.5 * wob) + rough * 0.35 * hash(i, Math.floor(t / 90)) * fall;
  } else if (mode === 'wait') {
    v = prof.breath * 1.1 + 0.2 * Math.max(0, Math.sin(t * 0.0045 - d * 6)) * fall;
  } else if (mode === 'rewind') {
    v = 0.55 * Math.max(0, Math.sin(-t * 0.012 + d * 9)) * fall + 0.04;
  } else {
    v = prof.breath * (0.65 + 0.35 * Math.sin(t * 0.0016 + i * 0.5));
  }
  v = Math.max(0.02, Math.min(1, v));
  if (prof.quant) v = Math.max(1, Math.round(v * prof.quant)) / prof.quant;
  return v;
}

/** What the agent says back before the costly action: the action, the thing, the money and where it goes. */
export function confirmLine(w, money) {
  const k = keyWords(w);
  const where = w.flow === 'out' ? `on ${w.card}` : `back to ${w.card}`;
  const what = [k.item, k.defect].filter(Boolean).join(', ');
  return `${w.actionLabel} ${what}: ${money} ${where}. Shall I go ahead?`;
}

/** The action stack, in the order the words land: find, change, pay, notify. */
export function stackFor(w) {
  const k = keyWords(w);
  return [
    { id: 'find', role: 'item', tier: 'read', kicker: 'Find', value: k.item, hint: 'Which one' },
    { id: 'change', role: 'defect', tier: 'write', kicker: w.kind === 'refund' ? 'Mark as' : 'Set', value: k.defect, hint: 'What changes' },
    { id: 'pay', role: 'amount', tier: 'costly', kicker: w.actionLabel, value: k.amount, hint: 'How much' },
    { id: 'notify', role: 'notify', tier: 'write', kicker: 'Then', value: w.notifyLabel || 'Text me when it’s done', hint: 'Who hears' },
  ];
}

/** The status line for each beat of the story. */
export const BEATS = ['Listening', 'Got it', 'Waiting for your yes', 'Doing it now', 'Done', 'Taking it back'];

/* ---------------- the element (browser only) ---------------- */

if (typeof window !== 'undefined' && typeof HTMLElement !== 'undefined') {
  const { VgElement, define, html, css, raw, formatMoney, prefersReducedMotion } = await import('../core/element.js');
  const { icon } = await import('../core/icons.js');
  const { brands } = await import('../themes/brand.js');
  const { personality, landingFrames } = await import('./_path.js');

  // How letters condense out of a bar, per brand: the glyph's entrance once its bar has collapsed.
  const CONDENSE = {
    base: { ms: 280, ease: 'cubic-bezier(0.2, 0, 0, 1)', from: { opacity: 0, transform: 'scaleY(1.7)', filter: 'blur(4px)' } },
    bonk: { ms: 420, ease: 'cubic-bezier(0.34, 1.56, 0.64, 1)', from: { opacity: 0, transform: 'scale(0.4, 2.2) translateY(0.2em)', filter: 'blur(0)' } },
    orvelle: { ms: 560, ease: 'cubic-bezier(0.4, 0, 0.2, 1)', from: { opacity: 0, transform: 'scaleY(1.25)', filter: 'blur(7px)' } },
    segfault: { ms: 150, ease: 'steps(3, jump-none)', from: { opacity: 0, transform: 'translateX(-0.15em)', filter: 'blur(0)' } },
    overprint: { ms: 320, ease: 'cubic-bezier(0.7, 0, 0.2, 1)', from: { opacity: 0, transform: 'translate(0.06em, -0.08em)', filter: 'blur(0)', textShadow: '0.1em 0.06em 0 var(--vg-ink)' } },
    wobble: { ms: 460, ease: 'cubic-bezier(0.34, 1.56, 0.64, 1)', from: { opacity: 0, transform: 'scale(1.6, 0.4)', filter: 'blur(0)' } },
    atlas: { ms: 300, ease: 'cubic-bezier(0.16, 0.84, 0.3, 1)', from: { opacity: 0, transform: 'translateY(0.3em)', filter: 'blur(3px)' } },
    lapcount: { ms: 60, ease: 'steps(1, start)', from: { opacity: 0, transform: 'none', filter: 'blur(0)' } },
    fern: { ms: 760, ease: 'cubic-bezier(0.3, 0, 0.2, 1)', from: { opacity: 0, transform: 'translateY(0.25em)', filter: 'blur(10px)' } },
  };
  const ICON = { find: 'search', change: 'edit', pay: 'coin', notify: 'send' };
  const YES = 'Yes, go ahead.';

  class VgKineticVoice extends VgElement {
    static props = {
      /** Play once instead of looping. */
      once: Boolean,
      /** Force a brand instead of reading it from the page. */
      brand: String,
      /** relaxed (default), hurried, letdown, annoyed: the sentence, the reply, the voice and the motion follow. */
      mood: String,
      /** A use case from cases.js other than the refund. */
      usecase: String,
    };

    static styles = css`
      :host { display: block; height: 100%; container-type: inline-size; color: var(--vg-fg); }
      .stage { position: relative; isolation: isolate; overflow: hidden; box-sizing: border-box; height: 100%; min-height: 640px;
        display: grid; grid-template-columns: minmax(0, 1fr) minmax(340px, 410px); grid-template-rows: auto minmax(0, 1fr);
        column-gap: clamp(32px, 6cqi, 112px); padding: 22px clamp(20px, 4.5cqi, 72px) 32px;
        background: var(--vg-bg); font-family: var(--vg-font-sans);
        --bar: var(--vg-fg); --bar-w: 4px; --pitch: 9px; --bar-r: 4px; --field-h: 168px; --orb: 112px; }
      .stage[data-mode="agent"], .stage[data-mode="wait"] { --bar: var(--vg-ink); }

      /* Top line */
      .top { grid-column: 1 / -1; display: flex; align-items: center; gap: 12px; min-height: 40px; }
      .brand { display: inline-flex; align-items: center; gap: 10px; color: var(--vg-ink); }
      .brand svg { width: 24px; height: 24px; }
      .brand b { color: var(--vg-fg); font: var(--vg-heading-weight, 650) var(--vg-text-lg) / 1 var(--vg-font-display);
        text-transform: var(--vg-heading-transform, none); letter-spacing: var(--vg-heading-tracking, 0); }
      .status { margin-left: auto; display: inline-flex; align-items: center; gap: 8px; padding: 8px 14px 8px 12px; border-radius: 999px;
        background: var(--vg-surface); border: var(--vg-border-w, 1px) var(--vg-border-style, solid) var(--vg-line);
        font: 600 var(--vg-text-sm) / 1 var(--vg-font-sans); white-space: nowrap; }
      .status .live { width: 8px; height: 8px; border-radius: 50%; background: var(--vg-fail, #d33); }
      .stage[data-mode="agent"] .status .live, .stage[data-mode="wait"] .status .live { background: var(--vg-ink); }
      .stage[data-beat="4"] .status .live { background: var(--vg-ok); }
      .mood { padding: 7px 12px; border-radius: 999px; font: 600 var(--vg-text-xs) / 1 var(--vg-font-sans); color: var(--vg-fg-2);
        border: 1px solid color-mix(in srgb, var(--vg-fg) 18%, transparent); white-space: nowrap; }

      /* The voice */
      .voice { align-self: center; display: grid; gap: clamp(20px, 3.2cqi, 40px); min-width: 0; }
      .ear { position: relative; height: var(--field-h); display: grid; grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr); align-items: center; gap: 14px; }
      .ear::before { content: ''; position: absolute; left: 0; right: 0; top: 50%; height: 1px; background: var(--vg-line); z-index: -1; }
      .wave { display: flex; align-items: center; gap: calc(var(--pitch) - var(--bar-w)); height: 100%; overflow: hidden; min-width: 0; }
      .wave.l { flex-direction: row-reverse; }
      .bar { flex: none; width: var(--bar-w); height: 4px; border-radius: var(--bar-r); background: var(--bar); transition: background-color 240ms; }
      .orb { position: relative; width: var(--orb); height: var(--orb); display: grid; place-items: center; }
      .orb .core { position: relative; z-index: 1; width: 100%; height: 100%; border-radius: 50%; display: grid; place-items: center;
        background: var(--vg-surface); color: var(--vg-ink); border: 2px solid var(--vg-line-strong); transition: background-color 240ms, color 240ms; }
      .orb .core svg { width: 38%; height: 38%; }
      .stage[data-mode="agent"] .orb .core, .stage[data-mode="wait"] .orb .core { background: var(--vg-ink); color: var(--vg-on-ink); border-color: var(--vg-ink); }
      .orb .ring { position: absolute; inset: 0; border-radius: 50%; border: 2px solid var(--vg-ink); opacity: 0; }

      .talk { display: grid; gap: 18px; align-content: start; min-height: 0; }
      .heard { margin: 0; max-width: 19ch; font: var(--vg-heading-weight, 650) clamp(30px, 3.9cqi, 58px) / 1.22 var(--vg-font-display);
        letter-spacing: -0.02em; color: var(--vg-fg); text-wrap: balance; }
      .tok { display: inline-block; white-space: nowrap; margin-right: 0.26em; position: relative; }
      .tok .w { position: relative; display: inline-block; }
      .c { position: relative; display: inline-block; }
      .c .g { display: inline-block; opacity: 0; transform-origin: 50% 60%; }
      .c .stem { position: absolute; left: 50%; top: 12%; bottom: 12%; width: var(--bar-w); margin-left: calc(var(--bar-w) / -2);
        border-radius: var(--bar-r); background: var(--vg-fg); opacity: 0; transform-origin: center; }
      .tok .mark { position: absolute; left: 0; right: 0; bottom: -0.06em; height: 0.09em; border-radius: 999px; background: var(--vg-ink);
        transform-origin: left center; transform: scaleX(0); }

      .bubble { justify-self: start; position: relative; display: grid; gap: 6px; max-width: 40ch; padding: 14px 18px 16px; opacity: 0;
        background: var(--vg-surface); border: var(--vg-border-w, 1px) var(--vg-border-style, solid) var(--vg-line);
        border-radius: calc(var(--vg-radius) * 2 + 6px) calc(var(--vg-radius) * 2 + 6px) calc(var(--vg-radius) * 2 + 6px) 6px;
        box-shadow: 0 18px 40px -24px rgb(0 0 0 / 0.35); }
      .bubble .who { display: flex; align-items: center; gap: 6px; color: var(--vg-ink); font: 700 var(--vg-text-2xs) / 1 var(--vg-font-sans);
        letter-spacing: var(--vg-tracking-caps); text-transform: uppercase; }
      .bubble .who svg { width: 14px; height: 14px; }
      .bubble .says { display: grid; }
      .bubble .says p { grid-area: 1 / 1; margin: 0; font: 500 clamp(16px, 1.5cqi, 20px) / 1.38 var(--vg-font-sans); color: var(--vg-fg); }
      .bubble .sw { opacity: 0; }
      .reply { justify-self: start; margin: -6px 0 0 clamp(48px, 10cqi, 160px); padding: 10px 16px; border-radius: 999px; background: var(--vg-fg); color: var(--vg-bg);
        font: 650 var(--vg-text-lg) / 1 var(--vg-font-display); opacity: 0; }
      .reply .tok { margin-right: 0.22em; }
      .reply .c .stem { background: var(--vg-bg); }

      /* The action stack */
      .stack { align-self: center; display: grid; gap: 12px; min-width: 0; }
      .stack .kick { margin: 0 0 2px; color: var(--vg-fg-3); font: var(--vg-caps-weight, 600) var(--vg-text-xs) / 1 var(--vg-caps-font, var(--vg-font-sans));
        letter-spacing: var(--vg-tracking-caps); text-transform: var(--vg-caps-transform, uppercase); }
      .cards { list-style: none; margin: 0; padding: 0; display: grid; gap: 10px; }
      .card { position: relative; display: grid; grid-template-columns: 38px minmax(0, 1fr) auto; align-items: center; gap: 12px; min-height: 60px;
        padding: 10px 14px 10px 12px; background: var(--vg-surface); border-radius: calc(var(--vg-radius) * 1.5);
        border: var(--vg-border-w, 1px) var(--vg-border-style, solid) var(--vg-line); }
      .card[data-tier="read"] { --tc: var(--vg-read); --tc-soft: var(--vg-read-soft); }
      .card[data-tier="write"] { --tc: var(--vg-write); --tc-soft: var(--vg-write-soft); }
      .card[data-tier="costly"] { --tc: var(--vg-costly); --tc-soft: var(--vg-costly-soft); }
      .card .ic { width: 38px; height: 38px; display: grid; place-items: center; border-radius: var(--vg-radius); background: var(--tc-soft); color: var(--tc); }
      .card .txt { display: grid; gap: 3px; min-width: 0; }
      .card .k { color: var(--vg-fg-3); font: 600 var(--vg-text-2xs) / 1 var(--vg-font-sans); letter-spacing: var(--vg-tracking-caps); text-transform: uppercase; }
      .card .slot { position: relative; display: grid; min-height: 22px; align-items: center; }
      .card .slot > * { grid-area: 1 / 1; }
      .card .v { opacity: 0; justify-self: start; font: 650 var(--vg-text-lg) / 1.15 var(--vg-font-display); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 100%; }
      .card .hint { justify-self: start; padding: 4px 8px; border-radius: 6px; border: 1.5px dashed var(--vg-line-strong); color: var(--vg-fg-3);
        font: 600 var(--vg-text-2xs) / 1 var(--vg-font-sans); letter-spacing: 0.04em; text-transform: uppercase; }
      .card[data-id="change"] .v { padding: 3px 8px; border-radius: var(--vg-radius-sm, 2px); background: var(--vg-write); color: var(--vg-surface);
        font: 800 var(--vg-text-sm) / 1.2 var(--vg-font-display); letter-spacing: 0.05em; text-transform: uppercase; transform: rotate(var(--tilt, -2deg)); }
      .card[data-id="pay"] .v { font: 700 26px / 1 var(--vg-font-display); font-variant-numeric: tabular-nums; letter-spacing: -0.02em; }
      .card .ok { width: 26px; height: 26px; border-radius: 50%; display: grid; place-items: center; background: var(--vg-ok); color: var(--vg-surface); opacity: 0; }
      .card .found { position: absolute; inset: -4px; border-radius: calc(var(--vg-radius) * 1.5 + 4px); border: 2px dashed var(--vg-read); opacity: 0; pointer-events: none; }
      .card .side { display: grid; justify-items: end; gap: 6px; }
      .chip { display: inline-flex; align-items: center; gap: 6px; padding: 5px 9px; border-radius: 999px; background: var(--vg-surface-2, var(--vg-bg));
        font: 600 var(--vg-text-2xs) / 1 var(--vg-font-mono); color: var(--vg-fg-2); white-space: nowrap; }
      .lock { display: inline-flex; align-items: center; gap: 5px; padding: 5px 9px; border-radius: 999px; background: var(--vg-costly); color: var(--vg-on-costly, #fff);
        font: 700 var(--vg-text-2xs) / 1 var(--vg-font-sans); letter-spacing: 0.02em; white-space: nowrap; opacity: 0; }
      .gatebox { display: grid; justify-items: end; align-items: center; }
      .gatebox > * { grid-area: 1 / 1; }
      .switch { position: relative; width: 40px; height: 24px; border-radius: 999px; background: var(--vg-line); flex: none; }
      .switch .on { position: absolute; inset: 0; border-radius: inherit; background: var(--vg-write); opacity: 0; }
      .switch .knob { position: absolute; top: 3px; left: 3px; width: 18px; height: 18px; border-radius: 50%; background: var(--vg-surface); box-shadow: 0 1px 3px rgb(0 0 0 / 0.3); }

      .dock { position: relative; display: grid; margin-top: 6px; }
      .dock > * { grid-area: 1 / 1; }
      .hold { position: relative; overflow: hidden; height: 68px; width: 100%; border-radius: var(--vg-btn-radius, 16px); display: grid; place-items: center; cursor: pointer;
        background: var(--vg-costly-soft); color: var(--vg-costly); border: 2px solid var(--vg-costly); touch-action: none; user-select: none; -webkit-user-select: none;
        font: var(--vg-btn-weight, 650) var(--vg-text-lg) / 1 var(--vg-btn-font, var(--vg-font-sans)); text-transform: var(--vg-btn-transform, none);
        letter-spacing: var(--vg-btn-tracking, 0); opacity: 0; transform: translateY(24px); }
      .hold:focus-visible { outline: 3px solid var(--vg-costly); outline-offset: 3px; }
      .hold .fill { position: absolute; inset: 0; background: var(--vg-costly); clip-path: inset(0 100% 0 0); display: grid; place-items: center; color: var(--vg-on-costly, #fff); }
      .hold .fill .lbl { position: static; }
      .hold .lbl { position: relative; display: grid; justify-items: center; gap: 5px; }
      .hold .lbl b { display: inline-flex; align-items: center; gap: 8px; font-weight: inherit; }
      .hold .lbl small { font: 500 var(--vg-text-xs) / 1 var(--vg-font-sans); opacity: 0.8; text-transform: none; letter-spacing: 0; }
      .hold .lbl.done { position: absolute; color: var(--vg-on-costly, #fff); opacity: 0; }
      .hold .lbl.done small { opacity: 0.85; }

      .receipt { position: relative; display: grid; gap: 8px; justify-items: start; padding: 18px 18px 18px 20px; opacity: 0; transform: translateY(30px);
        background: var(--vg-surface); border-radius: calc(var(--vg-radius) * 2 + 4px); border: var(--vg-border-w, 1px) var(--vg-border-style, solid) var(--vg-line);
        box-shadow: 0 22px 50px -28px rgb(0 0 0 / 0.45); }
      .receipt .rk { color: var(--vg-fg-3); font: 600 var(--vg-text-2xs) / 1 var(--vg-font-mono); letter-spacing: 0.08em; text-transform: uppercase; }
      .receipt .big { font: 700 40px / 1 var(--vg-font-display); letter-spacing: -0.02em; font-variant-numeric: tabular-nums; }
      .receipt p { margin: 0; color: var(--vg-fg-2); font-size: var(--vg-text-sm); line-height: 1.4; max-width: 30ch; padding-right: 64px; }
      .undo { display: inline-flex; align-items: center; gap: 6px; padding: 9px 15px; border-radius: 999px; border: 1.5px solid var(--vg-line-strong); cursor: pointer;
        font: 600 var(--vg-text-sm) / 1 var(--vg-font-sans); color: var(--vg-fg); background: transparent; }
      .undo:hover { background: var(--vg-surface-2, var(--vg-bg)); }
      .undo:focus-visible { outline: 2px solid var(--vg-ink); outline-offset: 2px; }
      .stamp { position: absolute; right: 16px; top: 16px; width: 84px; height: 84px; border-radius: 50%; display: grid; place-items: center; text-align: center;
        border: 3px solid var(--vg-ok); color: var(--vg-ok); font: 800 11px / 1.1 var(--vg-font-display); letter-spacing: 0.03em; text-transform: uppercase; opacity: 0; padding: 4px; box-sizing: border-box; }
      .replay { position: absolute; right: clamp(20px, 4.5cqi, 72px); bottom: 10px; z-index: 12; padding: 6px 10px; border: 0; background: transparent; color: var(--vg-fg-3);
        font: 600 var(--vg-text-xs) / 1 var(--vg-font-sans); cursor: pointer; display: inline-flex; gap: 6px; align-items: center; }
      .replay:hover { color: var(--vg-fg); }

      /* Flying things (the choreographies add theirs through choreoCss) */
      .layer { position: absolute; inset: 0; pointer-events: none; z-index: 10; }
      ${choreoCss}
      .fly { position: absolute; transform-origin: center; white-space: nowrap; padding: 0 0.22em 0.04em; border-radius: calc(var(--vg-radius) * 0.9);
        font: var(--vg-heading-weight, 650) var(--fs, 40px) / 0.98 var(--vg-font-display); letter-spacing: -0.02em;
        color: var(--tc); background: var(--tc-soft); border: 2px solid var(--tc); will-change: transform, opacity; }
      .fly[data-tier="read"] { border-style: dashed; }
      .coin { position: absolute; width: 36px; height: 36px; margin: -18px 0 0 -18px; border-radius: 50%; display: grid; place-items: center;
        background: var(--vg-ok); color: var(--vg-surface); font: 800 17px/1 var(--vg-font-display); box-shadow: inset 0 -4px 0 rgb(0 0 0 / 0.2), 0 6px 14px -6px rgb(0 0 0 / 0.4); opacity: 0; }
      .finger { position: absolute; width: 46px; height: 46px; margin: -23px 0 0 -23px; border-radius: 50%; opacity: 0;
        background: color-mix(in srgb, var(--vg-fg) 22%, transparent); border: 2px solid color-mix(in srgb, var(--vg-fg) 55%, transparent); }
      .timer { position: absolute; width: 1px; height: 1px; opacity: 0; }

      /* Each brand hears in its own hand */
      [data-world="bonk"] { --bar-w: 12px; --pitch: 18px; --bar-r: 8px; }
      [data-world="bonk"] .bar { background: var(--vg-surface); border: 2.5px solid var(--vg-fg); box-shadow: 2px 3px 0 var(--vg-fg); box-sizing: border-box; min-height: 12px; }
      [data-world="bonk"][data-mode="agent"] .bar, [data-world="bonk"][data-mode="wait"] .bar { background: var(--vg-ink); }
      [data-world="bonk"] .orb .core { border: 3px solid var(--vg-fg); box-shadow: 5px 5px 0 var(--vg-fg); }
      [data-world="bonk"] .card, [data-world="bonk"] .receipt, [data-world="bonk"] .bubble { border: 3px solid var(--vg-fg); box-shadow: 4px 4px 0 var(--vg-fg); }
      [data-world="bonk"] .card:nth-child(odd) { transform: rotate(-0.6deg); }
      [data-world="bonk"] .card:nth-child(even) { transform: rotate(0.5deg); }
      [data-world="bonk"] .card .ic { border-radius: 50%; border: 2px solid var(--vg-fg); }
      [data-world="bonk"] .ear::before { height: 3px; background: var(--vg-fg); opacity: 0.12; }
      [data-world="bonk"] .heard { text-transform: uppercase; letter-spacing: -0.01em; }

      [data-world="orvelle"] { --bar-w: 1.5px; --pitch: 8px; --bar-r: 0; }
      [data-world="orvelle"] .orb .core { border: 1px solid var(--vg-fg); }
      [data-world="orvelle"] .orb .ring { border-width: 1px; }
      [data-world="orvelle"] .heard { font-weight: 400; letter-spacing: -0.01em; }
      [data-world="orvelle"] .cards { gap: 0; }
      [data-world="orvelle"] .card { background: transparent; border: 0; border-bottom: 1px solid var(--vg-line-strong); border-radius: 0; padding: 14px 2px; }
      [data-world="orvelle"] .card:first-child { border-top: 1px solid var(--vg-line-strong); }
      [data-world="orvelle"] .card .ic { background: transparent; border: 1px solid var(--vg-fg); border-radius: 50%; color: var(--vg-fg); }
      [data-world="orvelle"] .card .v { font-weight: 400; font-style: italic; }
      [data-world="orvelle"] .card[data-id="change"] .v { font-style: normal; font-weight: 600; transform: none; }
      [data-world="orvelle"] .card .found { border-radius: 0; }
      [data-world="orvelle"] .bubble { border-radius: 0; box-shadow: none; border-color: var(--vg-line-strong); }
      [data-world="orvelle"] .bubble .says p { font-family: var(--vg-font-display); font-size: clamp(17px, 1.6cqi, 22px); font-style: italic; }

      [data-world="segfault"] { --bar-w: 8px; --pitch: 11px; --bar-r: 0; }
      [data-world="segfault"] .bar { background: repeating-linear-gradient(to top, var(--bar) 0 5px, transparent 5px 7px); }
      [data-world="segfault"] .orb .core { border-radius: 0; border: 2px solid var(--vg-ink); }
      [data-world="segfault"] .orb .ring { border-radius: 0; }
      [data-world="segfault"] .heard, [data-world="segfault"] .bubble .says p { font-family: var(--vg-font-mono); }
      [data-world="segfault"] .heard { font-weight: 600; letter-spacing: -0.04em; }
      [data-world="segfault"] .cards { gap: 4px; }
      [data-world="segfault"] .card { border: 0; border-left: 3px solid var(--vg-ink); border-radius: 0; background: var(--vg-surface); }
      [data-world="segfault"] .card .ic { border-radius: 0; background: transparent; border: 1px solid var(--tc); }
      [data-world="segfault"] .card .v { font-family: var(--vg-font-mono); }
      [data-world="segfault"] .card .found { border-radius: 0; }
      [data-world="segfault"] .bubble { border-radius: 0; }
      [data-world="segfault"] .bubble .says p::before { content: '> '; color: var(--vg-ink); }
      [data-world="segfault"] .status .live { border-radius: 0; }

      [data-world="overprint"] { --bar-w: 7px; --pitch: 12px; --bar-r: 1px; }
      [data-world="overprint"] .bar { box-shadow: 3px 2px 0 color-mix(in srgb, var(--vg-ink) 70%, transparent); }
      [data-world="overprint"][data-mode="agent"] .bar, [data-world="overprint"][data-mode="wait"] .bar { box-shadow: 3px 2px 0 color-mix(in srgb, var(--vg-fg) 55%, transparent); }
      [data-world="overprint"] .orb .core { border: 2px solid var(--vg-fg); box-shadow: 5px 4px 0 var(--vg-ink); }
      [data-world="overprint"] .heard { text-shadow: 0.035em 0.025em 0 color-mix(in srgb, var(--vg-ink) 45%, transparent); }
      [data-world="overprint"] .card { border: 0; border-top: 2px solid var(--vg-fg); border-radius: 0; background: transparent; }
      [data-world="overprint"] .card .ic { border-radius: 1px; background: var(--vg-ink); color: var(--vg-on-ink); box-shadow: 3px 3px 0 var(--vg-fg); transform: rotate(-3deg); }
      [data-world="overprint"] .card .found { border-radius: 0; }
      [data-world="overprint"] .bubble, [data-world="overprint"] .receipt { border: 1.5px solid var(--vg-fg); border-radius: 2px; box-shadow: 6px 6px 0 var(--vg-ink); }

      [data-world="fern"] { --bar-w: 10px; --pitch: 16px; --bar-r: 999px; }
      [data-world="fern"] .bar { min-height: 10px; background: color-mix(in srgb, var(--bar) 82%, transparent); }
      [data-world="fern"] .orb .core { border: 0; border-radius: 46% 54% 52% 48% / 50% 46% 54% 50%; background: var(--vg-ink-soft, var(--vg-surface)); }
      [data-world="fern"] .orb .ring { border-radius: 46% 54% 52% 48% / 50% 46% 54% 50%; }
      [data-world="fern"] .heard { font-weight: 500; }
      [data-world="fern"] .card { border: 0; border-radius: 22px; box-shadow: 0 8px 22px -14px rgb(40 60 40 / 0.45); }
      [data-world="fern"] .card .ic { border-radius: 50% 50% 50% 10px; }
      [data-world="fern"] .card .found { border-radius: 26px; }
      [data-world="fern"] .bubble { border: 0; border-radius: 26px 26px 26px 8px; }
      [data-world="fern"] .receipt { border: 0; border-radius: 28px; }

      /* Lapcount: a recorder. One long track that fills from the left, a red record light, one ruled lane per action. */
      [data-world="lapcount"] { --bar-w: 2px; --pitch: 4px; --bar-r: 0; --bars: 220; --orb: 62px; --field-h: 150px; --tilt: 0deg; }
      [data-world="lapcount"] .ear { grid-template-columns: 84px minmax(0, 1fr); gap: 0; border: 1px solid var(--vg-line-strong); border-radius: 8px; overflow: hidden; padding-top: 26px; box-sizing: border-box; height: calc(var(--field-h) + 26px);
        background: repeating-linear-gradient(90deg, var(--vg-line-strong) 0 1px, transparent 1px 60px) 84px 17px / 100% 9px no-repeat, repeating-linear-gradient(90deg, var(--vg-line-strong) 0 1px, transparent 1px 6px) 84px 21px / 100% 5px no-repeat,
          linear-gradient(var(--vg-line-strong), var(--vg-line-strong)) 0 26px / 100% 1px no-repeat, linear-gradient(var(--vg-surface-2), var(--vg-surface-2)) 0 0 / 100% 26px no-repeat, linear-gradient(var(--vg-surface-2), var(--vg-surface-2)) 0 0 / 84px 100% no-repeat,
          repeating-linear-gradient(90deg, var(--vg-line) 0 1px, transparent 1px 60px) 84px 0 / 100% 100% no-repeat, var(--vg-surface); }
      [data-world="lapcount"] .ear::before { left: 84px; top: calc(50% + 13px); z-index: 0; }
      [data-world="lapcount"] .wave.l { display: none; }
      [data-world="lapcount"] .orb { justify-self: center; }
      [data-world="lapcount"] .orb .core, [data-world="lapcount"][data-mode] .orb .core { background: var(--vg-surface); color: transparent; border: 2px solid var(--vg-fg-2); box-shadow: inset 0 0 0 4px var(--vg-surface), inset 0 0 0 40px var(--vg-fg-3); transition: none; }
      [data-world="lapcount"][data-mode="user"] .orb .core, [data-world="lapcount"][data-mode="yes"] .orb .core { box-shadow: inset 0 0 0 4px var(--vg-surface), inset 0 0 0 40px var(--vg-fail); }
      [data-world="lapcount"] .orb .ring { border-color: var(--vg-costly); }
      [data-world="lapcount"] .tok .w { isolation: isolate; }
      [data-world="lapcount"] .tok.key { margin-right: 0.32em; }
      [data-world="lapcount"] .tok .mark { z-index: -1; left: -0.12em; right: -0.1em; top: 0.06em; bottom: 0; height: auto; border-radius: 3px; background: var(--tc-soft); border-left: 0.09em solid var(--tc); }
      [data-world="lapcount"] .tok[data-tier="read"] { --tc: var(--vg-read); --tc-soft: var(--vg-read-soft); }
      [data-world="lapcount"] .tok[data-tier="write"] { --tc: var(--vg-write); --tc-soft: var(--vg-write-soft); }
      [data-world="lapcount"] .tok[data-tier="costly"] { --tc: var(--vg-costly); --tc-soft: var(--vg-costly-soft); }
      [data-world="lapcount"] .cards { gap: 0; border: 1px solid var(--vg-line-strong); border-radius: 8px; overflow: hidden; }
      [data-world="lapcount"] .card { border: 0; border-left: 5px solid var(--tc); border-radius: 0; box-shadow: 0 1px 0 var(--vg-line); }
      [data-world="lapcount"] .card .ic { background: transparent; }
      [data-world="lapcount"] .card .k { text-transform: none; }
      [data-world="lapcount"] .card .found { inset: 0; border: 1.5px solid var(--vg-read); border-radius: 0; }
      [data-world="lapcount"] .card[data-id="change"] .v { font: 600 var(--vg-text-md) / 1.2 var(--vg-font-sans); letter-spacing: 0; text-transform: none; color: var(--vg-bg); }
      [data-world="lapcount"] .card[data-id="pay"] .v, [data-world="lapcount"] .receipt .big { font-family: var(--vg-font-mono); font-weight: 500; letter-spacing: -0.04em; }
      [data-world="lapcount"] .card .hint { border-radius: 3px; text-transform: none; letter-spacing: 0; }
      [data-world="lapcount"] :is(.status, .mood, .bubble, .receipt, .reply, .undo, .switch, .chip, .lock) { border-radius: 5px; }
      [data-world="lapcount"] .switch .knob { border-radius: 3px; }
      [data-world="lapcount"] :is(.lock, .hold .lbl.done, .hold .fill) { color: var(--vg-bg); }
      [data-world="lapcount"] .stamp { width: auto; height: auto; padding: 9px 11px 13px; border: 1px solid var(--vg-ok); border-left-width: 5px; border-radius: 3px; font: 600 13px / 1 var(--vg-font-mono); letter-spacing: -0.02em; text-transform: none;
        background: repeating-linear-gradient(90deg, var(--vg-ok) 0 1px, transparent 1px 8px) 0 100% / 100% 6px no-repeat, var(--vg-ok-soft); }
      [data-world="lapcount"].static .stamp { transform: none; }

      /* Finished frame: reduced motion, or ?still */
      .static .c .g, .static .card .v, .static .card .ok, .static .card .found, .static .bubble, .static .receipt, .static .stamp, .static .switch .on { opacity: 1; }
      .static .tok .mark { transform: scaleX(1); }
      .static .card .hint, .static .hold, .static .bubble .g1, .static .reply { opacity: 0; }
      .static .bubble .g2 .sw { opacity: 1; }
      .static .switch .knob { transform: translateX(16px); }
      .static .receipt { transform: none; }
      .static .stamp { transform: rotate(-8deg); }
      .static .heard .tok:not(.key) { opacity: 0.3; }
      .static .card .found { opacity: 0.8; }
      .static .replay { display: none; }
      .static .bar, .static .orb .core { transition: none; }
      .static .bubble .g1 { display: none; }

      /* Phone: one column, the sentence on top, the stack under the thumb */
      @container (max-width: 860px) {
        .stage { grid-template-columns: minmax(0, 1fr); grid-template-rows: auto auto minmax(0, 1fr) auto; row-gap: 14px; min-height: 0;
          padding: 14px 16px 20px; --field-h: 86px; --orb: 66px; }
        .top { min-height: 34px; }
        .brand b { font-size: var(--vg-text-md); }
        .status { padding: 6px 11px 6px 10px; font-size: var(--vg-text-xs); }
        .mood { display: none; }
        .voice { align-self: start; gap: 12px; }
        .talk { display: grid; gap: 0; min-height: 164px; }
        .talk > .heard, .talk > .bubble, .talk > .reply { grid-area: 1 / 1; }
        .reply { align-self: end; justify-self: end; margin: 0; padding: 8px 14px; font-size: var(--vg-text-md); }
        .bubble { align-self: start; max-width: none; padding: 12px 14px 14px; }
        .bubble .says p { font-size: 15px; }
        .heard { font-size: clamp(23px, 6.6cqi, 34px); max-width: none; line-height: 1.2; }
        .stack { align-self: end; gap: 8px; }
        .cards { gap: 7px; }
        .card { min-height: 50px; padding: 7px 12px 7px 9px; grid-template-columns: 32px minmax(0, 1fr) auto; gap: 10px; }
        .card .ic { width: 32px; height: 32px; }
        .card .v { font-size: var(--vg-text-md); }
        .card[data-id="pay"] .v { font-size: 21px; }
        .hold { height: 60px; font-size: var(--vg-text-md); align-self: end; }
        .receipt { padding: 14px 14px 14px 16px; gap: 6px; }
        .receipt .big { font-size: 32px; }
        .receipt p { font-size: var(--vg-text-xs); padding-right: 84px; }
        .stamp { width: 80px; height: 80px; right: 10px; top: 10px; font-size: 10px; letter-spacing: 0.02em; }
        .replay { right: 12px; bottom: 2px; }
        [data-world="lapcount"] { --field-h: 84px; --orb: 44px; }
        [data-world="bonk"] { --bar-w: 9px; --pitch: 13px; }
        [data-world="fern"] { --bar-w: 8px; --pitch: 12px; }
        [data-world="orvelle"] .card { padding: 9px 2px; }
        .static .heard { opacity: 0; }
      }
    `;

    connected() {
      this._watchBrand();
      requestAnimationFrame(() => this.restart());
    }

    disconnected() {
      this._mo?.disconnect();
      this._ro?.disconnect();
      cancelAnimationFrame(this._raf);
      this._run = null;
      this.shadowRoot.getAnimations?.().forEach((a) => a.cancel());
    }

    // Renders happen only on restart: a stray re-render would wipe the bars the waveform draws into.
    requestUpdate() {}

    changed(name) {
      if ((name === 'brand' || name === 'mood' || name === 'usecase') && this._run) queueMicrotask(() => this.restart());
    }

    _brandId() {
      if (this.brand) return this.brand;
      const host = this.closest('[data-vg-brand]') || document.documentElement;
      return host.getAttribute('data-vg-brand') || host.getAttribute('data-brand') || 'base';
    }

    _watchBrand() {
      this._mo?.disconnect();
      const host = this.closest('[data-vg-brand]') || document.documentElement;
      this._mo = new MutationObserver(() => { if (this._brandId() !== this._shown) this.restart(); });
      this._mo.observe(host, { attributes: true, attributeFilter: ['data-vg-brand', 'data-brand'] });
    }

    _world() { return moodWorld(applyCase(worldFor(this._shown), this._shown, this.usecase), this.mood); }

    render() {
      const id = this._brandId();
      this._shown = id;
      const w = this._world();
      const brand = brands.find((b) => b.id === id) || brands[0];
      const money = (n) => formatMoney(n, w.currency);
      const logo = raw(brand.logoSvg || '');
      const toks = speechTokens(w.sentence);
      const cards = stackFor(w);
      let k = 0;
      const chars = (s) => [...s].map((ch) => (ch === ' ' ? raw('&nbsp;') : html`<span class="c"><i class="stem"></i><b class="g">${ch}</b></span>`));
      const words = (s, cls) => html`<p class="${cls}">${s.split(' ').map((x) => html`<span class="sw">${x} </span>`)}</p>`;
      const cue = MOODS[this.mood]?.cue;
      return html`
        <div class="stage" data-world="${id}" data-mode="idle" data-beat="0">
          <header class="top">
            <span class="brand">${logo}<b>${brand.name}</b></span>
            ${cue ? html`<span class="mood">${cue}</span>` : ''}
            <span class="status" role="status"><i class="live"></i><span data-status>${BEATS[0]}</span></span>
          </header>

          <section class="voice" aria-label="What you said">
            <div class="ear" aria-hidden="true">
              <div class="wave l"></div>
              <div class="orb"><i class="ring"></i><i class="ring"></i><span class="core">${logo}</span></div>
              <div class="wave r"></div>
            </div>
            <div class="talk">
              <p class="heard" aria-label="${w.sentence.replace(/[[\]]/g, '')}">${toks.map((t) => {
                const role = t.key ? w.roles[k++] : '';
                return t.key
                  ? html`<span class="tok key" aria-hidden="true" data-role="${role}" data-tier="${ROLE_TIER[role]}" data-text="${t.text}"><span class="w">${chars(t.text)}<i class="mark"></i></span>${chars(t.tail)}</span>`
                  : html`<span class="tok" aria-hidden="true">${chars(t.text + t.tail)}</span>`;
              })}</p>
              <div class="bubble" aria-live="polite">
                <span class="who">${logo}${brand.name}</span>
                <div class="says">${words(confirmLine(w, money(w.amount)), 'g1')}${words(w.doneMsg || 'Done.', 'g2')}</div>
              </div>
              <p class="reply" aria-hidden="true">${YES.split(' ').map((x) => html`<span class="tok">${chars(x)}</span>`)}</p>
            </div>
          </section>

          <section class="stack phone" aria-label="What the assistant will do">
            <p class="kick">From your words</p>
            <ol class="cards">${cards.map((c) => html`
              <li class="card" data-id="${c.id}" data-tier="${c.tier}">
                <span class="ic">${raw(icon(ICON[c.id], 18))}</span>
                <span class="txt"><span class="k">${c.kicker}</span>
                  <span class="slot" data-slot="${c.id === 'pay' ? 'amount' : c.id}"><span class="hint">${c.hint}</span><span class="v">${c.id === 'pay' ? money(w.amount) : c.value}</span></span></span>
                <span class="side">${c.id === 'pay'
                  ? html`<span class="gatebox"><span class="lock">${raw(icon('lock', 11))} Needs your yes</span><span class="ok">${raw(icon('check', 14))}</span></span><span class="chip" data-card>${w.card}</span>`
                  : c.id === 'notify' ? html`<span class="switch"><i class="on"></i><i class="knob"></i></span>`
                  : html`<span class="ok">${raw(icon('check', 14))}</span>`}</span>
                ${c.id === 'find' ? html`<i class="found"></i>` : ''}
              </li>`)}</ol>
            <div class="dock">
              <button class="hold" type="button" data-hold aria-label="Hold to ${w.verb} ${money(w.amount)}, or say yes">
                <span class="lbl"><b>${raw(icon('hand', 18))} Hold to ${w.verb} ${money(w.amount)}</b><small>or just say “yes”</small></span>
                <i class="fill" aria-hidden="true"><span class="lbl"><b>${raw(icon('hand', 18))} Hold to ${w.verb} ${money(w.amount)}</b><small>or just say “yes”</small></span></i>
                <span class="lbl done"><b>${raw(icon('check', 18))} <span data-approved>Approved</span></b><small>${w.card}</small></span>
              </button>
              <div class="receipt" role="status">
                <span class="rk">${w.receiptKicker}</span>
                <span class="big">${money(w.amount)}</span>
                <p>${w.eta}</p>
                <button class="undo" type="button" data-click="onUndo" data-undo>${raw(icon('undo', 14))} Undo</button>
                <span class="stamp">${w.stamp}</span>
              </div>
            </div>
          </section>

          <button class="replay" type="button" data-click="restart">${raw(icon('refresh', 12))} Replay</button>
          <div class="layer"></div>
          <i class="timer"></i>
        </div>`;
    }

    /* ---------------- the waveform ---------------- */

    _buildBars() {
      const pitch = parseFloat(getComputedStyle(this.$('.stage')).getPropertyValue('--pitch')) || 9;
      const halves = this.$$('.wave');
      const cap = parseInt(getComputedStyle(this.$('.stage')).getPropertyValue('--bars'), 10) || 48;
      const n = Math.max(6, Math.min(cap, Math.floor((halves[0]?.clientWidth || halves[1]?.clientWidth || 200) / pitch)));
      if (n === this._n && halves[0].children.length === n) return;
      this._n = n;
      halves.forEach((h) => h.replaceChildren(...Array.from({ length: n }, () => Object.assign(document.createElement('i'), { className: 'bar' }))));
      this._bars = halves.map((h) => [...h.children]);
      this._cur = new Float32Array(n);
    }

    _mode(m) {
      this._m = m;
      this._mt = performance.now();
      this.$('.stage')?.setAttribute('data-mode', m);
    }

    _drawBars(t, still = false) {
      const prof = this._prof;
      const fh = this.$('.ear')?.clientHeight || 120;
      const n = this._n;
      const orb = this.$('.orb .core');
      let peak = 0;
      for (let i = 0; i < n; i++) {
        const target = barLevel(i, n, t, prof, this._m);
        const v = still ? target : (this._cur[i] += (target - this._cur[i]) * (1 - prof.smooth));
        peak = Math.max(peak, v);
        const h = `${Math.max(3, v * fh).toFixed(1)}px`;
        this._bars[0][i].style.height = h;
        this._bars[1][i].style.height = h;
      }
      if (orb) orb.style.transform = `scale(${(1 + (this._m === 'idle' ? 0 : peak * 0.08)).toFixed(3)})`;
    }

    _loop() {
      cancelAnimationFrame(this._raf);
      const tick = (now) => {
        if (!this._bars) return;
        this._drawBars(now - (this._mt || 0));
        this._raf = requestAnimationFrame(tick);
      };
      this._raf = requestAnimationFrame(tick);
    }

    /* ---------------- the story ---------------- */

    _tokens() {
      const cs = getComputedStyle(this);
      const n = (v, d) => { const x = parseFloat(v); return Number.isFinite(x) && x > 0 ? x : d; };
      return {
        dur1: n(cs.getPropertyValue('--vg-dur-1'), 120),
        dur2: n(cs.getPropertyValue('--vg-dur-2'), 200),
        dur3: n(cs.getPropertyValue('--vg-dur-3'), 320),
        easeOut: cs.getPropertyValue('--vg-ease-out').trim() || 'cubic-bezier(0.2, 0, 0, 1)',
        spring: cs.getPropertyValue('--vg-spring-snappy').trim() || cs.getPropertyValue('--vg-ease-out').trim() || 'ease-out',
        gentle: cs.getPropertyValue('--vg-spring-gentle').trim() || cs.getPropertyValue('--vg-ease-out').trim() || 'ease-out',
      };
    }

    /** Back to the first word, then play. */
    async restart() {
      const run = {};
      this._run = run;
      this._gate = null;
      this._undoReq = null;
      cancelAnimationFrame(this._raf);
      this.shadowRoot.getAnimations?.().forEach((a) => a.cancel());
      this._n = 0;
      this.update();
      this._prof = voiceProfile(this.mood, this._shown);
      this._buildBars();
      this._ro?.disconnect();
      this._ro = new ResizeObserver(() => { const n = this._n; this._buildBars(); if (n !== this._n && this._still) this._drawBars(5200, true); });
      this._ro.observe(this.$('.ear'));
      this._bindHold();
      const stage = this.$('.stage');
      this._still = prefersReducedMotion() || document.documentElement.classList.contains('still');
      if (this._still) {
        stage.classList.add('static');
        this._status(4);
        this._mode('agent');
        this._drawBars(5200, true);
        this.$('[data-approved]').textContent = 'Approved';
        return;
      }
      this._t = this._tokens();
      this._p = personality({ dur3: this._t.dur3, easeOut: this._t.easeOut, spring: this._t.spring });
      ({ p: this._p, t: this._t } = moodMotion(this._p, this._t, this.mood));
      this._flyEase = this._p.stepped ? this._t.easeOut : 'cubic-bezier(0.45, 0, 0.2, 1)';
      this._ch = choreo(this._shown);
      this._mode('idle');
      this._loop();
      try {
        do {
          await this._play(run);
          if (this.once) break;
          await this._wait(900, run);
        } while (this._run === run);
      } catch (e) {
        if (e?.name !== 'AbortError' && this._run === run) throw e;
      }
    }

    _alive(run) { if (this._run !== run) throw new DOMException('replaced', 'AbortError'); }

    _a(el, frames, opts) {
      const a = el.animate(frames, { fill: 'both', ...opts });
      this._trail.at(-1).push(a);
      return a;
    }

    _group() { this._trail.push([]); }

    _wait(ms, run) {
      this._alive(run);
      return this.$('.timer').animate([{ opacity: 0 }, { opacity: 0 }], { duration: Math.max(1, ms) }).finished.then(() => this._alive(run));
    }

    _center(el) {
      const s = this.$('.stage').getBoundingClientRect();
      const r = el.getBoundingClientRect();
      return { x: r.left - s.left + r.width / 2, y: r.top - s.top + r.height / 2, w: r.width, h: r.height, left: r.left - s.left, top: r.top - s.top };
    }

    _status(i) {
      const lab = this.$('[data-status]');
      this.$('.stage')?.setAttribute('data-beat', String(i));
      if (!lab || lab.textContent === BEATS[i]) return;
      lab.textContent = BEATS[i];
      if (!this._still) lab.animate([{ opacity: 0, transform: 'translateY(5px)' }, { opacity: 1, transform: 'none' }], { duration: 240, easing: 'cubic-bezier(0.2, 0, 0, 1)' });
    }

    /** Letters condense out of their bars, one word after another, timed like speech. Returns when the last one is heard. */
    _condense(tokEls, timeline) {
      const cd = CONDENSE[this._shown] || CONDENSE.base;
      const prof = this._prof;
      tokEls.forEach((tok, wi) => {
        const { start, dur } = timeline[wi];
        const cs = [...tok.querySelectorAll('.c')];
        const per = Math.min(60, dur / Math.max(1, cs.length));
        cs.forEach((c, j) => {
          const d = Math.round(start + j * per);
          const lvl = (0.55 + 0.45 * Math.abs(Math.sin(wi * 1.7 + j * 0.9))) * (0.6 + 0.4 * prof.energy);
          const bar = Math.max(160, Math.round(cd.ms * 0.7));
          this._a(c.querySelector('.stem'), [
            { opacity: 0, transform: 'scaleY(0.1)' },
            { opacity: 1, transform: `scaleY(${lvl.toFixed(2)})`, offset: 0.3 },
            { opacity: 0.9, transform: 'scaleY(0.12)', offset: 0.75 },
            { opacity: 0, transform: 'scaleY(0.02)' },
          ], { duration: bar, delay: d, easing: this._p.stepped ? 'steps(4, end)' : 'ease-in-out', fill: 'forwards' });
          this._a(c.querySelector('.g'), [cd.from, { opacity: 1, transform: 'none', filter: 'blur(0)', ...(cd.from.textShadow ? { textShadow: '0 0 0 transparent' } : {}) }],
            { duration: cd.ms, delay: Math.round(d + bar * 0.55), easing: cd.ease });
        });
      });
    }

    /** The agent's words appear as it says them, while its bars speak. */
    async _say(p, run) {
      const sws = [...p.querySelectorAll('.sw')];
      const per = Math.round(this._prof.syllable * 1.15 + 60);
      this._mode('agent');
      sws.forEach((s, i) => this._a(s, [{ opacity: 0, transform: 'translateY(4px)' }, { opacity: 1, transform: 'none' }], { duration: 220, delay: i * per, easing: this._t.easeOut }));
      await this._wait(sws.length * per + 220, run);
    }

    async _play(run) {
      const { dur2, dur3 } = this._t;
      const p = this._p;
      p.run = run;
      this._trail = [];
      this.$('.layer').replaceChildren();
      this.$('[data-approved]').textContent = 'Approved';
      const w = this._world();

      /* 1 · You say it: the bars listen, and each word condenses out of them */
      this._status(0);
      this._mode('idle');
      await this._wait(700, run);
      this._group();
      const toks = this.$$('.heard .tok');
      const tl = wordTimeline(speechTokens(w.sentence), this._prof);
      this._mode('user');
      this._condense(toks, tl.words);
      await this._wait(tl.total + 300, run);
      this._mode('idle');
      this._status(1);
      this._group();
      this.$$('.heard .tok.key .mark').forEach((m, i) => this._a(m, [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: dur3, delay: i * 90, easing: this._t.spring }));
      await this._wait(dur3 + 520, run);

      /* 2 · The key words detach and fly into the action stack */
      const key = (role) => this.$(`.heard .tok[data-role="${role}"]`);
      const card = (id) => this.$(`.card[data-id="${id}"]`);
      const fill = (id) => {
        const c = card(id);
        this._a(c.querySelector('.hint'), [{ opacity: 1 }, { opacity: 0 }], { duration: dur2 });
        this._a(c.querySelector('.v'), [{ opacity: 0, transform: 'scale(0.7)' }, { opacity: 1, transform: id === 'change' ? 'rotate(var(--tilt, -2deg))' : 'none' }], { duration: dur3, easing: this._t.spring });
        this._a(c, landingFrames(p.squash * 0.35), { duration: dur3 + 80, composite: 'add' });
      };
      const tick = (id) => { const ok = card(id).querySelector('.ok'); if (ok) this._a(ok, [{ opacity: 0, transform: 'scale(0.4)' }, { opacity: 1, transform: 'scale(1)' }], { duration: dur3, easing: this._t.spring }); };
      await this._fly(key('item'), card('find').querySelector('.v'), 'read', run, () => {
        fill('find');
        this._a(card('find').querySelector('.found'), [{ opacity: 0, transform: 'scale(1.05)' }, { opacity: 0.8, transform: 'scale(1)' }], { duration: dur3, easing: this._t.easeOut });
        tick('find');
      });
      await this._fly(key('defect'), card('change').querySelector('.v'), 'write', run, () => { fill('change'); tick('change'); });
      await this._fly(key('action'), card('pay').querySelector('.k'), 'costly', run, () => {
        this._a(card('pay').querySelector('.lock'), [{ opacity: 0, transform: 'translateX(10px)' }, { opacity: 1, transform: 'none' }], { duration: dur3, easing: this._t.easeOut });
        this._a(card('pay'), [{ transform: 'translateX(0)' }, { transform: 'translateX(-6px)' }, { transform: 'translateX(4px)' }, { transform: 'translateX(0)' }], { duration: 320, composite: 'add' });
      });
      await this._fly(key('amount'), card('pay').querySelector('.v'), 'write', run, () => fill('pay'));
      await this._fly(key('notify'), card('notify').querySelector('.v'), 'write', run, () => {
        fill('notify');
        this._a(card('notify').querySelector('.switch .knob'), [{ transform: 'translateX(0)' }, { transform: 'translateX(16px)' }], { duration: dur2 + 60, easing: this._t.spring });
        this._a(card('notify').querySelector('.switch .on'), [{ opacity: 0 }, { opacity: 1 }], { duration: dur2 });
      });

      /* 3 · The costly one waits: the agent says it back, the orb listens for "yes" */
      this._group();
      this._status(2);
      const hold = this.$('[data-hold]');
      this._a(hold, [{ opacity: 0, transform: 'translateY(24px)' }, { opacity: 1, transform: 'none' }], { duration: dur3 + 120, easing: this._t.gentle });
      // Wide: the words you said stay, the filler dims. Phone: the reply takes their place.
      if (this.$('.stage').clientWidth <= 860) this._a(this.$('.heard'), [{ opacity: 1 }, { opacity: 0 }], { duration: dur3 });
      else this.$$('.heard .tok:not(.key)').forEach((t) => this._a(t, [{ opacity: 1 }, { opacity: 0.3 }], { duration: dur3 }));
      this._a(this.$('.bubble'), [{ opacity: 0, transform: 'translateY(12px) scale(0.98)' }, { opacity: 1, transform: 'none' }], { duration: dur3, easing: this._t.easeOut });
      const gate = this._armGate(run);
      await this._say(this.$('.bubble .g1'), run);
      this._group();
      this._mode('wait');
      this.$$('.orb .ring').forEach((r, i) => this._a(r, [{ opacity: 0.7, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(1.9)' }],
        { duration: 1300, delay: i * 650, iterations: Infinity, easing: 'ease-out', fill: 'none' }));
      // Untouched, a spoken "yes" arrives by itself; a hold in progress is always let finish.
      let how = await Promise.race([gate, this._wait(2600, run).then(() => 'timeout')]);
      while (how === 'timeout') {
        if (!this._holding) { how = await this._spokenYes(run); break; }
        how = await Promise.race([gate, this._wait(300, run).then(() => 'timeout')]);
      }
      this._alive(run);
      this._gate = null;
      this.$$('.orb .ring').forEach((r) => r.getAnimations().forEach((a) => a.cancel()));
      this._group();
      this.$('[data-approved]').textContent = how === 'voice' ? 'Approved by voice' : 'Approved';
      hold.querySelectorAll('.lbl:not(.done)').forEach((l) => this._a(l, [{ opacity: 1 }, { opacity: 0 }], { duration: dur2 }));
      this._a(hold.querySelector('.lbl.done'), [{ opacity: 0, transform: 'scale(0.7)' }, { opacity: 1, transform: 'none' }], { duration: dur3, easing: this._t.spring });
      this._a(hold, landingFrames(p.squash * 0.5), { duration: dur3 + 100, composite: 'add' });
      this._a(card('pay').querySelector('.lock'), [{ opacity: 1 }, { opacity: 0, transform: 'scale(0.8)' }], { duration: dur2 });
      this._a(card('pay').querySelector('.ok'), [{ opacity: 0, transform: 'scale(0.4)' }, { opacity: 1, transform: 'none' }], { duration: dur3, delay: 80, easing: this._t.spring });
      await this._wait(dur3 + 200, run);

      /* 4 · Watch it happen: the money moves */
      this._status(3);
      this._mode('idle');
      this._group();
      const from = this._center(card('pay').querySelector('.v'));
      const to = this._center(this.$('[data-card]'));
      const out = w.flow === 'out';
      await this._ch.pay(this, out ? to : from, out ? from : to, run, { EUR: '€', USD: '$', GBP: '£' }[w.currency] || '¤', p);
      this._alive(run);
      await this._wait(dur2, run);

      /* 5 · The spoken receipt */
      this._group();
      this._status(4);
      this._a(hold, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(20px)' }], { duration: dur3, easing: 'cubic-bezier(0.5, 0, 0.75, 0)' });
      this._a(this.$('.receipt'), [{ opacity: 0, transform: 'translateY(30px)' }, { opacity: 1, transform: 'none' }], { duration: dur3 + 200, delay: Math.round(dur3 * 0.5), easing: this._t.gentle });
      if (how === 'voice') this._a(this.$('.reply'), [{ opacity: 1 }, { opacity: 0 }], { duration: dur2 });
      this._a(this.$('.bubble .g1'), [{ opacity: 1 }, { opacity: 0 }], { duration: dur2 });
      await this._say(this.$('.bubble .g2'), run);
      this._mode('idle');
      this._group();
      this._ch.stamp(this, this.$('.stamp'), p);
      await this._wait(600, run);

      /* 6 · Take it back: Undo now, or by itself after a while */
      const asked = await Promise.race([new Promise((r) => { this._undoReq = r; }), this._wait(5200, run).then(() => false)]);
      this._undoReq = null;
      this._alive(run);
      this._status(5);
      if (!asked) {
        const u = this._center(this.$('[data-undo]'));
        const tap = Object.assign(document.createElement('i'), { className: 'finger' });
        tap.style.left = `${u.x}px`;
        tap.style.top = `${u.y}px`;
        this.$('.layer').append(tap);
        await tap.animate([
          { opacity: 0, transform: 'translate(30px, 50px) scale(1.2)' },
          { opacity: 1, transform: 'translate(0, 0) scale(1)', offset: 0.6 },
          { opacity: 1, transform: 'translate(0, 0) scale(0.8)', offset: 0.8 },
          { opacity: 0, transform: 'translate(0, 0) scale(1.1)' },
        ], { duration: 900, fill: 'both', easing: 'ease-out' }).finished;
        this._alive(run);
      }
      this._mode('rewind');
      await this._rewind(run);
      this._mode('idle');
      this._status(0);
    }

    /** A spoken "yes": the bars jump, the word condenses out of them, the button fills by itself. */
    async _spokenYes(run) {
      this._gate?.close();
      this._group();
      this._mode('yes');
      const reply = this.$('.reply');
      this._a(reply, [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 200, easing: this._t.easeOut });
      const toks = [...reply.querySelectorAll('.tok')];
      const tl = wordTimeline(toks.map((t) => ({ text: t.textContent, tail: '' })), { ...this._prof, syllable: Math.min(170, this._prof.syllable) });
      this._condense(toks, tl.words);
      await this._wait(tl.total + 260, run);
      this._mode('wait');
      const f = this._a(this.$('.hold .fill'), [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)' }], { duration: 620, easing: 'cubic-bezier(0.3, 0, 0.2, 1)' });
      await f.finished;
      return 'voice';
    }

    /** The hold-to-approve button: real pointer and keyboard holds. Resolves 'hand' when held to the end. */
    _armGate(run) {
      let done = false;
      let anim = null;
      return new Promise((resolve) => {
        const finish = (how) => { if (done) return; done = true; this._holding = false; resolve(how); };
        this._gate = {
          close: () => { done = true; this._holding = false; },
          start: () => {
            if (done || this._run !== run) return;
            this._holding = true;
            if (this._m === 'wait' || this._m === 'idle') this._mode('wait');
            anim = this._a(this.$('.hold .fill'), [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)' }], { duration: 1100, easing: 'linear' });
            this._a(this.$('[data-hold]'), [{ transform: 'scale(1)' }, { transform: 'scale(0.97)' }], { duration: 1100, easing: 'ease-out', composite: 'add' });
            const mine = anim;
            mine.finished.then(() => { if (this._holding && anim === mine && mine.playbackRate > 0) finish('hand'); }).catch(() => {});
          },
          stop: () => {
            if (done || !anim || !this._holding) return;
            this._holding = false;
            anim.updatePlaybackRate(-3);
          },
        };
      });
    }

    _bindHold() {
      const b = this.$('[data-hold]');
      if (!b || b._vgBound) return;
      b._vgBound = true;
      b.addEventListener('pointerdown', (e) => { e.preventDefault(); b.setPointerCapture?.(e.pointerId); this._gate?.start(); });
      ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((t) => b.addEventListener(t, () => this._gate?.stop()));
      b.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); this._gate?.start(); } });
      b.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') this._gate?.stop(); });
      b.addEventListener('contextmenu', (e) => e.preventDefault());
    }

    onUndo() {
      if (this._undoReq) this._undoReq(true);
    }

    /** A word copy flies from the sentence to its card, the brand's way (choreo.js). */
    async _fly(src, target, tier, run, land) {
      this._alive(run);
      this._group();
      const p = this._p;
      const { dur3 } = this._t;
      const a = this._center(src.querySelector('.w') || src);
      const b = this._center(target);
      const fs = parseFloat(getComputedStyle(this.$('.heard')).fontSize) || 40;
      const tfs = Math.min(1, Math.max(0.32, (parseFloat(getComputedStyle(target).fontSize) || 15) / fs));
      const fly = document.createElement('span');
      fly.className = 'fly';
      fly.dataset.tier = tier;
      fly.textContent = src.dataset.text || src.textContent;
      fly.style.setProperty('--fs', `${fs}px`);
      this.$('.layer').append(fly);
      const fr = fly.getBoundingClientRect();
      fly.style.left = `${a.x - fr.width / 2}px`;
      fly.style.top = `${a.y - fr.height / 2}px`;
      this._a(src, [{ transform: 'translateY(0)' }, { transform: 'translateY(-0.05em)' }, { transform: 'translateY(0)' }], { duration: dur3 });
      const moved = await this._ch.travel(this, { fly, src, target, tier, a, b, tfs, run, p, t: this._t });
      const end = moved.end;
      if (tier === 'costly' && /translate\(/.test(end)) {
        this._a(fly, [{ transform: end }, { transform: end.replace(/translate\(([-\d.]+)px/, (m, x) => `translate(${parseFloat(x) - 10}px`) }, { transform: end }],
          { duration: 260, easing: 'ease-out' });
      }
      await land?.(fly);
      if (moved.leave) moved.leave();
      else {
        this._a(fly, [{ opacity: tier === 'read' ? 0.7 : 1, transform: end }, { opacity: 0, transform: end.replace(/scale\(([^)]+)\)$/, (m, s) => `scale(${s.split(',').map((v) => (parseFloat(v) * 0.8).toFixed(3)).join(', ')})`) }],
          { duration: Math.max(160, dur3 * 0.6), delay: tier === 'costly' ? 160 : 0, easing: 'ease-in' });
      }
      await this._wait(Math.max(240, dur3 * 0.7), run);
    }

    /** Undo: every group plays backward, last first, faster than it came. */
    async _rewind(run) {
      for (const g of [...this._trail].reverse()) {
        this._alive(run);
        const anims = g.filter((a) => a instanceof Animation && a.playState !== 'idle');
        anims.forEach((a) => { if (a.effect?.getTiming().iterations === Infinity) { a.cancel(); return; } a.updatePlaybackRate(-3.4); a.play(); });
        await Promise.all(anims.map((a) => a.finished.catch(() => {})));
        anims.filter((a) => a.seek).forEach((a) => a.cancel());
      }
      this._alive(run);
      this.$('.layer').replaceChildren();
      this.shadowRoot.getAnimations().forEach((a) => a.cancel());
    }
  }

  define('vg-kinetic-voice', VgKineticVoice);
}
