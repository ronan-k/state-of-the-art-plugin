// How the user feels changes how the interface moves and talks.
// The brand sets the voice (Bonk bounces, Orvelle glides); the mood sets the tempo on top of it:
// someone in a hurry gets a snap, someone relaxed gets smooth, someone let down gets a soft hand,
// someone annoyed gets short, firm moves and no jokes.
// Each mood rewrites the user's sentence from the world's own words, the agent's reply, and the motion profile.

import { tokenize } from './_path.js';

/** The world's key words by role: { action: 'Refund', amount: '8 euros', defect: 'squashed', item: 'Chili Puffs', notify: 'text me' }. */
export function keyWords(w) {
  const out = {};
  let k = 0;
  for (const t of tokenize(w.sentence)) if (t.key) out[w.roles[k++]] = t.text;
  return out;
}

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const low = (s) => s.charAt(0).toLowerCase() + s.slice(1);

export const MOODS = {
  relaxed: {
    label: 'Relaxed', feel: 'smooth',
    cue: 'Sounds relaxed · smooth',
    // The world's own sentence, unchanged.
    sentence: null,
    reply: null,
    motion: { tempo: 1, flight: 1, squash: 1, stretch: 1, tilt: 1, lift: 1 },
  },
  hurried: {
    label: 'In a hurry', feel: 'snap',
    cue: 'Sounds in a hurry · snap',
    roles: ['action', 'amount', 'defect', 'item', 'notify'],
    sentence: (k) => `[${cap(k.action)}] [${k.amount}], quick. [${cap(k.defect)}] [${k.item}]. [${cap(k.notify)}].`,
    reply: (k) => `Done. ${k.amount} back. Text sent.`,
    // Any other use case: same tempo, words that fit an order, a booking or a change.
    any: { roles: ['action', 'item', 'defect', 'amount', 'notify'],
      sentence: (k) => `[${cap(k.action)}] the [${k.item}], [${k.defect}]. [${cap(k.amount)}]. [${cap(k.notify)}]. Quick.`,
      reply: (k) => `Done. ${cap(k.item)}, ${k.defect}.` },
    motion: { tempo: 0.55, flight: 0.55, squash: 0.3, stretch: 0.5, tilt: 0.3, lift: 0.6 },
  },
  letdown: {
    label: 'Let down', feel: 'soft',
    cue: 'Sounds let down · soft',
    roles: ['action', 'amount', 'defect', 'item', 'notify'],
    sentence: (k) => `Could you [${low(k.action)}] the [${k.amount}]? The [${k.defect}] [${k.item}] let me down. [${cap(k.notify)}] after?`,
    reply: (k) => `I’m so sorry about that. Your ${k.amount} is on its way back, and I’ve texted you.`,
    any: { roles: ['action', 'item', 'defect', 'amount', 'notify'],
      sentence: (k) => `Sorry, long day. Could you [${low(k.action)}] the [${k.item}], [${k.defect}]? [${cap(k.amount)}] is fine. And [${low(k.notify)}]?`,
      reply: (k) => `Of course, leave it with me. ${cap(k.item)}, ${k.defect}: all taken care of. Rest a little.` },
    motion: { tempo: 1.55, flight: 1.45, squash: 0, stretch: 0.3, tilt: 0.2, lift: 0.8, gentle: true },
  },
  annoyed: {
    label: 'Annoyed', feel: 'curt',
    cue: 'Sounds annoyed · curt',
    roles: ['item', 'defect', 'action', 'amount', 'notify'],
    sentence: (k) => `The [${k.item}] came [${k.defect}] again. [${cap(k.action)}] the [${k.amount}]. [${cap(k.notify)}].`,
    reply: (k) => `Sorted: ${k.amount} refunded. Sorry this happened again.`,
    any: { roles: ['action', 'item', 'defect', 'amount', 'notify'],
      sentence: (k) => `Third time I ask. [${cap(k.action)}] the [${k.item}], [${k.defect}]. [${cap(k.amount)}]. [${cap(k.notify)}].`,
      reply: (k) => `Done, no more steps: ${k.item}, ${k.defect}. Sorry for the wait.` },
    motion: { tempo: 0.5, flight: 0.5, squash: 0, stretch: 0, tilt: 0, lift: 0.35, hard: true },
  },
};

export const MOOD_IDS = Object.keys(MOODS);

/** The world as this mood would say it: sentence, roles and the agent's done message. */
export function moodWorld(w, id) {
  const m = MOODS[id];
  if (!m || !m.sentence) return w;
  const k = keyWords(w);
  const t = w.kind && w.kind !== 'refund' && m.any ? m.any : m;
  return { ...w, sentence: t.sentence(k), roles: t.roles, doneMsg: t.reply(k), mood: id };
}

/** Bend the brand's motion profile and timing tokens by the mood. Pure: returns new objects. */
export function moodMotion(p, t, id) {
  const m = MOODS[id]?.motion;
  if (!m) return { p, t };
  const tt = { ...t, dur1: t.dur1 * m.tempo, dur2: t.dur2 * m.tempo, dur3: t.dur3 * m.tempo };
  if (m.gentle) tt.spring = t.gentle || t.easeOut;
  if (m.hard) { tt.spring = 'cubic-bezier(0.3, 0, 0.1, 1)'; tt.easeOut = 'cubic-bezier(0.3, 0, 0.1, 1)'; }
  const pp = {
    ...p,
    flight: Math.round(p.flight * m.flight),
    squash: p.squash * m.squash,
    stretch: p.stretch * m.stretch,
    tilt: p.tilt * m.tilt,
    lift: p.lift * m.lift,
    overshoot: m.gentle || m.hard ? false : p.overshoot,
  };
  return { p: pp, t: tt };
}

/**
 * Read how someone feels from what they typed or said. Transparent on purpose: it returns the cues it used,
 * so the interface can show why it chose a tempo ("you said 'again' and used capitals").
 * Not a model: a handful of honest signals, good enough to set a tempo and easy to override.
 */
export function readMood(text = '') {
  const t = String(text);
  const low = t.toLowerCase();
  const words = low.match(/[a-zà-ÿ']+/g) || [];
  const has = (list) => list.filter((w) => low.includes(w));
  const score = { relaxed: 0.5, hurried: 0, letdown: 0, annoyed: 0 };
  const cues = [];
  const caps = (t.match(/\b[A-Z]{3,}\b/g) || []).length;
  const bangs = (t.match(/!/g) || []).length;
  const hurry = has(['now', 'quick', 'asap', 'hurry', 'fast', 'right away', 'urgent', 'vite', 'tout de suite']);
  const sad = has(['sad', 'disappointed', 'let me down', 'shame', 'spoiled', 'ruined', 'sorry', 'déçu', 'dommage', 'triste']);
  const angry = has(['again', 'ridiculous', 'unacceptable', 'seriously', 'third time', 'second time', 'always', 'never', 'encore', 'inadmissible', 'n\'importe quoi']);
  const polite = has(['please', 'could you', 'would you', 'thanks', 'thank you', 'merci', 's\'il vous plaît', 'pourriez']);
  if (hurry.length) { score.hurried += 1.2 * hurry.length; cues.push(`said “${hurry[0]}”`); }
  if (sad.length) { score.letdown += 1.2 * sad.length; cues.push(`said “${sad[0]}”`); }
  if (angry.length) { score.annoyed += 1.2 * angry.length; cues.push(`said “${angry[0]}”`); }
  if (caps) { score.annoyed += 0.8 * caps; cues.push('used capitals'); }
  if (bangs >= 2) { score.annoyed += 0.6; cues.push('several exclamation marks'); }
  if (polite.length) { score.letdown += 0.4; score.relaxed += 0.5; score.annoyed -= 0.4; cues.push(`said “${polite[0]}”`); }
  if (words.length && words.length <= 6 && !polite.length) { score.hurried += 0.6; cues.push('very short'); }
  const id = Object.entries(score).sort((a, b) => b[1] - a[1])[0][0];
  return { id, cues: cues.slice(0, 3), score };
}
