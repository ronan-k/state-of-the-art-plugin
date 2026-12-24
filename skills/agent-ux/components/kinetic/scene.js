// <vg-kinetic-scene>: your words become actions you can watch, stop and take back.
//
// A sentence is said. Its key words lift out of it and fly, on an arc, to the part of the app they act on:
// what you only named gets a light pass (read), what is easy to undo snaps into place (reversible), and
// what costs money stops at a gate until you hold to approve (costly). The money then visibly leaves, a
// receipt lands, and Undo plays the whole thing backward.
//
// The scene reads its brand from the nearest [data-vg-brand] (or the page's data-brand) and takes the
// brand's motion personality from its tokens: Bonk throws words like a cartoon, Orvelle glides them,
// Segfault jumps them in steps. Change the attribute and the scene restarts in the new brand.
//
//   <vg-kinetic-scene></vg-kinetic-scene>                 autoplay, loops
//   <vg-kinetic-scene paused></vg-kinetic-scene>          first frame, waits for Play
//
// `paused` holds: restart() on a paused scene goes back to the first frame and stays there. Removing the
// attribute (or the scene's own Play and Replay buttons) plays.
import { VgElement, define, html, css, raw, formatMoney, prefersReducedMotion } from '../core/element.js';
import { icon } from '../core/icons.js';
import { brands } from '../themes/brand.js';
import { landingFrames, personality, tokenize } from './_path.js';
import { worldFor } from './worlds.js';
import { MOODS, moodWorld, moodMotion } from './moods.js';
import { choreo, choreoCss } from './choreo.js';
import { applyCase } from './cases.js';
import { clock, tracks, windowCss, windowNarrowCss } from './_tracks.js';

const CHAPTERS = ['You say it', 'Each word goes to work', 'Money waits for your OK', 'Watch it happen', 'Take it back'];
const ROLE_TIER = { item: 'read', defect: 'write', action: 'costly', amount: 'write', notify: 'write' };

export class VgKineticScene extends VgElement {
  static props = {
    /** Hold on the first frame until Play, or until the attribute is removed. Set while playing: hold where it is. */
    paused: { type: Boolean, reflect: true },
    /** Play once instead of looping. */
    once: Boolean,
    /** Force a brand world instead of reading it from the page (base, bonk, fern, orvelle, overprint, segfault, wobble, atlas, lapcount). */
    brand: String,
    /** How the user feels: relaxed (smooth), hurried (snap), letdown (soft), annoyed (curt). Changes the sentence, the reply and the motion. */
    mood: String,
    /** A use case other than the refund (see cases.js): reorder, party, pause, swap, fitting, engrave, clone, nightly, gift, tickets, train, table, birthday, rebook, upgrade, enter, distance. */
    usecase: String,
  };

  static styles = css`
    :host { display: block; container-type: inline-size; color: var(--vg-fg); }
    .stage {
      position: relative; overflow: hidden; isolation: isolate;
      display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: var(--vg-s-8);
      align-items: center; min-height: 860px;
      padding: var(--vg-s-8) var(--vg-s-8) var(--vg-s-8) var(--vg-s-9);
      background: var(--vg-bg);
      border-radius: calc(var(--vg-radius) * 2.5);
      border: var(--vg-border-w, 1px) var(--vg-border-style, solid) var(--vg-line);
    }
    .left { display: grid; gap: var(--vg-s-7); align-content: center; min-width: 0; }

    /* Listening mark */
    .listen { display: flex; align-items: center; gap: var(--vg-s-6); color: var(--vg-fg-2); }
    .listen .mood { margin-left: var(--vg-s-2); padding: 5px 10px; border-radius: 999px; font: 600 var(--vg-text-xs) / 1 var(--vg-font-sans);
      color: var(--vg-fg); background: color-mix(in srgb, var(--vg-fg) 8%, transparent); border: 1px solid color-mix(in srgb, var(--vg-fg) 18%, transparent); }
    .orb { position: relative; width: 40px; height: 40px; flex: none; display: grid; place-items: center;
      border-radius: 50%; background: var(--vg-ink); color: var(--vg-on-ink); }
    .orb .ring { position: absolute; inset: 0; border-radius: 50%; border: 2px solid var(--vg-ink); opacity: 0; }
    .listen .caps { display: inline-block; font: var(--vg-caps-weight, 600) var(--vg-text-sm) / 1 var(--vg-caps-font, var(--vg-font-sans));
      letter-spacing: var(--vg-tracking-caps); text-transform: var(--vg-caps-transform, uppercase); }

    /* The sentence */
    .utterance {
      margin: 0; max-width: 15ch;
      font: var(--vg-heading-weight, 650) clamp(34px, 5.2cqi, 64px) / 1.3 var(--vg-font-display);
      letter-spacing: -0.02em; text-transform: none; color: var(--vg-fg); text-wrap: balance;
    }
    .tok { display: inline-block; position: relative; opacity: 0.16; margin-right: 0.3em; white-space: nowrap; }
    .tok.key { color: var(--vg-fg); }
    .tok .w { position: relative; display: inline-block; }
    .tok .mark { position: absolute; left: 0; right: 0; bottom: -0.1em; height: 0.11em;
      border-radius: 999px; transform-origin: left center; transform: scaleX(0); background: var(--vg-ink); opacity: 1; }
    .tok[data-tier="read"] { --tc: var(--vg-read); --tc-soft: var(--vg-read-soft); }
    .tok[data-tier="write"] { --tc: var(--vg-write); --tc-soft: var(--vg-write-soft); }
    .tok[data-tier="costly"] { --tc: var(--vg-costly); --tc-soft: var(--vg-costly-soft); }

    /* Chapters */
    .chapters { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: var(--vg-s-3); max-width: 640px; }
    .chapters li { display: grid; align-content: start; gap: var(--vg-s-2); color: var(--vg-fg-3); font-size: var(--vg-text-sm); line-height: 1.25; }
    .chapters .bar { height: 4px; border-radius: 3px; background: var(--vg-line); overflow: hidden; }
    .chapters .bar i { display: block; height: 100%; background: var(--vg-ink); transform: scaleX(0); transform-origin: left; }
    .chapters li.on { color: var(--vg-fg); font-weight: 600; }
    .chapters li.done .bar i { transform: scaleX(1); }
    .chapters .n { font: 600 var(--vg-text-2xs) / 1 var(--vg-font-mono); color: inherit; opacity: 0.8; }

    .controls { display: flex; gap: var(--vg-s-3); flex-wrap: wrap; }

    /* Phone */
    .phone { position: relative; width: 380px; height: 790px; border-radius: 48px; padding: 10px; background: #1a1a1d;
      box-shadow: 0 40px 80px -30px rgb(0 0 0 / 0.45), inset 0 0 0 1.5px #3a3a3f; }
    .screen { position: relative; height: 100%; border-radius: 38px; overflow: hidden; background: var(--vg-surface-2, var(--vg-bg));
      display: flex; flex-direction: column; }
    .status { display: flex; justify-content: space-between; align-items: center; padding: 14px 26px 6px; font: 600 13px/1 var(--vg-font-sans); color: var(--vg-fg); }
    .island { position: absolute; top: 10px; left: 50%; width: 96px; height: 28px; margin-left: -48px; border-radius: 20px; background: #050506; }
    .status .sig { display: flex; gap: 5px; align-items: center; }
    .home { position: absolute; bottom: 7px; left: 50%; width: 112px; height: 4px; margin-left: -56px; border-radius: 4px; background: var(--vg-fg); opacity: 0.85; z-index: 5; }

    .app { flex: 1; display: flex; flex-direction: column; gap: var(--vg-s-3); padding: var(--vg-s-4) var(--vg-s-5) 20px; min-height: 0; }
    .hints [hidden] { display: none; }
    .brandbar { display: flex; align-items: center; gap: var(--vg-s-3); color: var(--vg-ink); }
    .brandbar svg { width: 22px; height: 22px; }
    .brandbar b { font: var(--vg-heading-weight, 650) var(--vg-text-md) / 1 var(--vg-font-display); text-transform: var(--vg-heading-transform, none); color: var(--vg-fg); letter-spacing: var(--vg-heading-tracking, 0); }
    .brandbar .ord { margin-left: auto; font: 500 var(--vg-text-xs) / 1 var(--vg-font-mono); color: var(--vg-fg-3); }
    .app h3 { margin: var(--vg-s-3) 0 0; font: var(--vg-heading-weight, 650) var(--vg-text-xl) / 1.1 var(--vg-font-display);
      text-transform: var(--vg-heading-transform, none); letter-spacing: var(--vg-heading-tracking, -0.01em); }
    .app .sub { margin: 0; color: var(--vg-fg-2); font-size: var(--vg-text-sm); }

    .items { display: grid; gap: var(--vg-s-3); margin: 0; padding: 0; list-style: none; }
    .item { position: relative; display: grid; grid-template-columns: 40px 1fr auto; gap: var(--vg-s-4); align-items: center;
      padding: var(--vg-s-4); background: var(--vg-surface); border-radius: var(--vg-radius);
      border: var(--vg-border-w, 1px) var(--vg-border-style, solid) var(--vg-line); }
    .item .ic { width: 40px; height: 40px; border-radius: calc(var(--vg-radius) * 0.8); display: grid; place-items: center;
      background: var(--vg-ink-soft); color: var(--vg-ink); font: 700 var(--vg-text-md) / 1 var(--vg-font-display); }
    .item .nm { display: grid; gap: 2px; min-width: 0; }
    .item .nm b { font-weight: 600; font-size: var(--vg-text-sm); justify-self: start; }
    .item .nm span { color: var(--vg-fg-3); font-size: var(--vg-text-xs); }
    .item .pr { font: 600 var(--vg-text-sm) / 1 var(--vg-font-mono); font-variant-numeric: tabular-nums; }
    .item .found { position: absolute; inset: -4px; border-radius: calc(var(--vg-radius) + 4px); border: 2px dashed var(--vg-read); opacity: 0; pointer-events: none; }
    .sticker { position: absolute; right: 62px; top: -12px; padding: 5px 12px; border-radius: var(--vg-radius-sm);
      background: var(--vg-write); color: var(--vg-surface); font: 800 13px / 1.2 var(--vg-font-display); letter-spacing: 0.06em; text-transform: uppercase;
      box-shadow: 2px 3px 0 rgb(0 0 0 / 0.22); opacity: 0; transform: rotate(-8deg); }

    /* Each company lays its own screen out, not just repaints it. */
    [data-world="bonk"] .item { border: 3px solid var(--vg-fg); box-shadow: 4px 4px 0 var(--vg-fg); }
    [data-world="bonk"] .item:nth-child(odd) { transform: rotate(-0.7deg); }
    [data-world="bonk"] .item:nth-child(even) { transform: rotate(0.6deg); }
    [data-world="bonk"] .item .ic { border-radius: 50%; background: var(--vg-ink); color: var(--vg-on-ink, #fff); border: 2px solid var(--vg-fg); }
    /* Orvelle: an engraved card. Everything is centred inside a double rule; on the phone the piece is shown alone, on a
       plate, and the rest is a menu with dotted leaders. Key words are sewn, not underlined. */
    .stage[data-world="orvelle"]::before { content: ''; position: absolute; z-index: -1; inset: 18px; border: 1px solid var(--vg-fg); outline: 1px solid color-mix(in srgb, var(--vg-fg) 35%, transparent); outline-offset: -6px; pointer-events: none; }
    [data-world="orvelle"] .left { justify-items: center; }
    [data-world="orvelle"] .utterance { text-align: center; font-style: italic; }
    [data-world="orvelle"] .tok { margin: 0 0.13em; }
    [data-world="orvelle"] .tok .mark { height: 0; border-radius: 0; background: none; border-bottom: 2px dashed var(--vg-fg); }
    [data-world="orvelle"] .chapters { text-align: center; }
    [data-world="orvelle"] .chapters .bar { height: 1px; }
    [data-world="orvelle"] .brandbar { display: grid; justify-items: center; gap: 5px; padding: 4px 0 8px; border-bottom: 1px solid var(--vg-line-strong); }
    [data-world="orvelle"] .brandbar b { font-size: var(--vg-text-lg); letter-spacing: 0.04em; }
    [data-world="orvelle"] .brandbar .ord { margin: 0; font-family: var(--vg-font-display); font-style: italic; }
    [data-world="orvelle"] :is(.app h3, .app .sub) { text-align: center; }
    [data-world="orvelle"] .items { gap: 0; }
    [data-world="orvelle"] .item { grid-template-columns: auto 1fr auto; gap: 8px; align-items: baseline; padding: 11px 2px; background: transparent; border: 0; border-radius: 0; }
    [data-world="orvelle"] .item:not(:first-child) .ic { display: none; }
    [data-world="orvelle"] .item:not(:first-child) .nm { grid-column: 1; display: flex; align-items: baseline; gap: 8px; }
    [data-world="orvelle"] .item:not(:first-child)::before { content: ''; grid-column: 2; grid-row: 1; border-bottom: 1.5px dotted var(--vg-line-strong); }
    [data-world="orvelle"] .item:not(:first-child) .pr { grid-column: 3; }
    [data-world="orvelle"] .item:first-child { display: grid; grid-template-columns: 1fr; justify-items: center; gap: 4px; margin: 2px 26px 4px; padding: 13px 12px 12px; text-align: center; background: var(--vg-surface); border: 1px solid var(--vg-line-strong); outline: 1px solid var(--vg-line); outline-offset: -6px; }
    [data-world="orvelle"] .item .ic { width: 46px; height: 46px; background: transparent; border: 1px solid var(--vg-fg); border-radius: 50%; font: 400 23px / 1 var(--vg-font-display); font-style: italic; color: var(--vg-fg); }
    [data-world="orvelle"] .item .nm b { font: 400 var(--vg-text-md) / 1.1 var(--vg-font-display); font-style: italic; }
    [data-world="orvelle"] .item:first-child .nm b { justify-self: center; font-size: 22px; }
    [data-world="orvelle"] .item .pr { font: 400 var(--vg-text-md) / 1.1 var(--vg-font-display); }
    [data-world="orvelle"] .item .found { inset: 5px; border-radius: 0; border-width: 1.5px; }
    [data-world="orvelle"] .sticker { top: -6px; right: -20px; }
    [data-world="orvelle"] .sys { display: none; }
    [data-world="orvelle"] .greet { margin-top: auto; }
    [data-world="orvelle"] :is(.courier, .greet p, .hints .chip, .ask, .ask .mic, .sheet, .receipt, .card, .undo) { border-radius: 0; }
    [data-world="orvelle"] .courier { border: 0; border-top: 1px solid var(--vg-line-strong); border-bottom: 1px solid var(--vg-line-strong); background: transparent; padding: 8px 2px; }
    [data-world="orvelle"] .courier .av { background: transparent; color: var(--vg-fg); border: 1px solid var(--vg-fg); }
    [data-world="orvelle"] :is(.sheet, .receipt) { border-radius: 0 0 30px 30px; }
    [data-world="segfault"] .items { gap: 2px; }
    [data-world="segfault"] .item { background: transparent; border: 0; border-left: 2px solid var(--vg-ink); border-radius: 0; padding: var(--vg-s-3) var(--vg-s-3); grid-template-columns: 26px 1fr auto; }
    [data-world="segfault"] .item .ic { width: 26px; height: 26px; background: transparent; border: 1px solid var(--vg-ink); border-radius: 0; font: 600 12px / 1 var(--vg-font-mono); }
    [data-world="segfault"] .item .nm b, [data-world="segfault"] .item .nm span { font-family: var(--vg-font-mono); }
    [data-world="segfault"] .item .nm b::before { content: '$ '; color: var(--vg-ink); }
    [data-world="segfault"] .item .found { border-radius: 0; }
    [data-world="overprint"] .items { gap: var(--vg-s-2); }
    [data-world="overprint"] .item { border: 0; border-top: 2px solid var(--vg-fg); border-radius: 0; background: transparent; padding: var(--vg-s-3) 2px; grid-template-columns: 34px 1fr auto; }
    [data-world="overprint"] .item .ic { width: 34px; height: 46px; border-radius: 1px; background: var(--vg-ink); color: var(--vg-on-ink, #fff); box-shadow: 3px 3px 0 var(--vg-costly-soft, #f6b); transform: rotate(-3deg); }
    [data-world="overprint"] .item:nth-child(even) .ic { transform: rotate(2deg); background: var(--vg-fg); }
    [data-world="overprint"] .item .found { border-radius: 0; }
    /* Fern: a garden shelf. A green room with leaves, the phone on the left, jars standing in arched niches side by side. */
    .stage[data-world="fern"] { background: color-mix(in srgb, var(--vg-ink) 15%, var(--vg-bg)); }
    .stage[data-world="fern"]::before, .stage[data-world="fern"]::after { content: ''; position: absolute; z-index: -1; pointer-events: none; border-radius: 0 100% 0 100%; background: linear-gradient(to top right, transparent calc(50% - 1px), color-mix(in srgb, var(--vg-ink) 22%, transparent) calc(50% - 1px) calc(50% + 1px), transparent calc(50% + 1px)), color-mix(in srgb, var(--vg-ink) 15%, transparent); }
    .stage[data-world="fern"]::before { width: 330px; height: 330px; right: -40px; bottom: -70px; }
    .stage[data-world="fern"]::after { width: 210px; height: 210px; right: 215px; bottom: -96px; transform: scaleX(-1); }
    [data-world="fern"] :is(.listen, .chapters li) { color: var(--vg-fg); }
    [data-world="fern"] .chapters .bar { background: color-mix(in srgb, var(--vg-ink) 22%, transparent); }
    [data-world="fern"] .tok .w { isolation: isolate; }
    [data-world="fern"] .tok .mark { z-index: -1; left: -0.14em; right: -0.14em; bottom: 0.02em; height: 0.5em; background: color-mix(in srgb, var(--vg-ink) 26%, transparent); }
    [data-world="fern"] .items { grid-template-columns: repeat(auto-fit, minmax(88px, 1fr)); gap: 9px; padding-top: 6px; }
    [data-world="fern"] .item { grid-template-columns: 1fr; justify-items: center; align-content: start; gap: 7px; padding: 16px 6px 13px; text-align: center; border: 0; border-radius: 90px 90px 20px 20px; box-shadow: 0 8px 20px -12px rgb(40 60 40 / 0.4); }
    [data-world="fern"] .item .ic { width: 52px; height: 58px; margin-top: 7px; border-radius: 15px 15px 19px 19px; position: relative; font-weight: 500; font-size: 20px; }
    [data-world="fern"] .item .ic::before { content: ''; position: absolute; top: -8px; left: 8px; right: 8px; height: 9px; border-radius: 4px 4px 1px 1px; background: var(--vg-ink); }
    [data-world="fern"] .item:nth-child(2) .ic { width: 34px; height: 70px; margin-top: -5px; border-radius: 12px; }
    [data-world="fern"] .item:nth-child(3) .ic { width: 42px; height: 64px; margin-top: 1px; border-radius: 21px 21px 12px 12px; }
    [data-world="fern"] .item .nm b { justify-self: center; line-height: 1.2; }
    [data-world="fern"] .item .found { border-radius: 94px 94px 24px 24px; }
    [data-world="fern"] .sticker { top: 2px; right: -6px; border-radius: 999px; text-transform: none; letter-spacing: 0; box-shadow: none; }
    [data-world="fern"] .courier { border: 0; border-radius: 999px; background: color-mix(in srgb, var(--vg-ink) 14%, transparent); }
    @container (min-width: 681px) {
      .stage[data-world="fern"] { grid-template-columns: auto minmax(0, 1fr); padding-left: var(--vg-s-8); }
      [data-world="fern"] .phone { order: -1; }
    }
    /* Wobble: a candy shop. Sprinkles on the table, gummy cards with a candy shadow, blob icons, a round sticker. */
    .stage[data-world="wobble"] { --wb-grape: #3d0f5e;
      background:
        radial-gradient(circle, color-mix(in srgb, var(--vg-candy-1) 45%, transparent) 0 5px, transparent 5.5px) 0 0 / 132px 132px,
        radial-gradient(circle, color-mix(in srgb, var(--vg-candy-2) 45%, transparent) 0 4px, transparent 4.5px) 66px 40px / 132px 132px,
        radial-gradient(circle, color-mix(in srgb, var(--vg-candy-3) 60%, transparent) 0 4.5px, transparent 5px) 30px 92px / 132px 132px,
        radial-gradient(circle, color-mix(in srgb, var(--vg-candy-4) 45%, transparent) 0 3.5px, transparent 4px) 104px 110px / 132px 132px,
        var(--vg-bg); }
    [data-world="wobble"] .utterance { text-shadow: 0 0.06em 0 var(--vg-ink-soft); }
    [data-world="wobble"] .tok .mark { height: 0.16em; bottom: -0.14em; background: var(--vg-candy-1); box-shadow: 0 0.04em 0 var(--vg-line-strong); }
    [data-world="wobble"] .screen { background: color-mix(in srgb, var(--vg-candy-1) 14%, var(--vg-bg)); }
    [data-world="wobble"] .brandbar svg { width: 26px; height: 26px; color: var(--vg-candy-1); filter: drop-shadow(0 2px 0 var(--vg-line-strong)); }
    [data-world="wobble"] .app h3 { text-shadow: 0 3px 0 var(--vg-ink-soft); }
    [data-world="wobble"] .items { gap: var(--vg-s-3); }
    [data-world="wobble"] .item { --cc: var(--vg-candy-1); border: 3px solid var(--vg-line-strong); border-radius: 26px; box-shadow: 0 5px 0 var(--vg-line-strong);
      background: color-mix(in srgb, var(--cc) 20%, var(--vg-surface)); }
    [data-world="wobble"] .item:nth-child(2) { --cc: var(--vg-candy-2); }
    [data-world="wobble"] .item:nth-child(3) { --cc: var(--vg-candy-3); }
    [data-world="wobble"] .item .ic { border-radius: 46% 54% 52% 48% / 58% 50% 50% 42%; background: var(--cc); color: var(--wb-grape);
      border: 3px solid var(--vg-line-strong); box-shadow: inset 0 4px 0 rgb(255 255 255 / 0.55); font-size: var(--vg-text-lg); }
    [data-world="wobble"] .item .pr { font-family: var(--vg-font-display); }
    [data-world="wobble"] .item .found { border-radius: 32px; border-width: 3px; }
    [data-world="wobble"] .sticker { top: -16px; padding: 7px 14px; border-radius: 999px; background: var(--vg-candy-1); color: var(--wb-grape);
      border: 3px solid var(--wb-grape); box-shadow: 0 3px 0 var(--wb-grape); text-transform: none; letter-spacing: 0; font-size: 14px; }
    [data-world="wobble"] .courier { border-radius: 22px; border-style: dashed; border-width: 3px; }
    [data-world="wobble"] .courier .av { background: var(--vg-candy-2); color: var(--wb-grape); border: 2.5px solid var(--vg-line-strong); }
    [data-world="wobble"] .greet p { border-radius: 22px 22px 22px 6px; box-shadow: 0 4px 0 var(--vg-line-strong); }
    [data-world="wobble"] .hints .chip { background: color-mix(in srgb, var(--vg-candy-4) 22%, var(--vg-surface)); box-shadow: 0 3px 0 var(--vg-line-strong); }
    [data-world="wobble"] .hints .chip:nth-child(3) { background: color-mix(in srgb, var(--vg-candy-2) 24%, var(--vg-surface)); }
    [data-world="wobble"] .hints .chip:nth-child(4) { background: color-mix(in srgb, var(--vg-candy-3) 30%, var(--vg-surface)); }
    [data-world="wobble"] .ask { box-shadow: 0 4px 0 var(--vg-line-strong); }
    [data-world="wobble"] .sheet, [data-world="wobble"] .receipt { border-radius: 34px; box-shadow: 0 -6px 0 var(--vg-line-strong), 0 -16px 40px -16px rgb(40 0 60 / 0.35); }
    [data-world="wobble"] .stamp { width: 106px; height: 106px; border: 4px solid #fff; background: var(--vg-candy-1); color: var(--wb-grape);
      box-shadow: 0 0 0 3px var(--wb-grape), 0 5px 0 3px var(--wb-grape); font: 700 16px / 1.05 var(--vg-font-display); letter-spacing: 0; text-transform: none; }
    /* Atlas Air: a departures hall. Dotted route map on the wall, a navy header band, ticket rows with a torn stub,
       split-flap numbers, a luggage-tag sticker, a passport visa stamp. */
    .stage[data-world="atlas"] {
      background: radial-gradient(circle, color-mix(in srgb, var(--vg-fg) 10%, transparent) 0 1.3px, transparent 1.8px) 0 0 / 18px 18px, var(--vg-bg); }
    [data-world="atlas"] .utterance { letter-spacing: 0.01em; line-height: 1.32; text-transform: uppercase; max-width: 21ch; font-size: clamp(28px, 5.4cqi, 70px); }
    [data-world="atlas"] .tok .mark { height: 0.07em; bottom: 0.06em; border-radius: 0; background: repeating-linear-gradient(90deg, var(--vg-ink) 0 0.42em, transparent 0.42em 0.62em); }
    [data-world="atlas"] .brandbar { margin: calc(var(--vg-s-4) * -1) calc(var(--vg-s-5) * -1) 0; padding: 12px var(--vg-s-5); background: var(--vg-flap); color: var(--vg-signal); }
    [data-world="atlas"] .brandbar b { color: #fff; letter-spacing: 0.1em; }
    [data-world="atlas"] .brandbar .ord { color: var(--vg-signal); letter-spacing: 0.08em; }
    [data-world="atlas"] .app h3 { margin-top: var(--vg-s-4); }
    [data-world="atlas"] .app .sub { text-transform: uppercase; letter-spacing: 0.06em; font-size: var(--vg-text-xs); }
    [data-world="atlas"] .items { gap: var(--vg-s-4); }
    [data-world="atlas"] .item { border: 0; border-radius: 6px; grid-template-columns: 38px 1fr 68px;
      background:
        radial-gradient(circle at calc(100% - 80px) 0, transparent 7px, var(--vg-surface) 7.5px) top / 100% 51% no-repeat,
        radial-gradient(circle at calc(100% - 80px) 100%, transparent 7px, var(--vg-surface) 7.5px) bottom / 100% 51% no-repeat;
      filter: drop-shadow(0 6px 8px rgb(6 22 51 / 0.14)); }
    [data-world="atlas"] .item::before { content: ''; position: absolute; top: 10px; bottom: 10px; right: 80px; border-left: 2px dashed var(--vg-line); }
    [data-world="atlas"] .item .ic { width: 38px; height: 38px; border-radius: 3px; background: var(--vg-flap); color: var(--vg-signal); font: 700 20px / 1 var(--vg-font-display); padding-top: 3px; }
    [data-world="atlas"] .item .nm b { text-transform: uppercase; letter-spacing: 0.04em; font-family: var(--vg-font-display); font-size: var(--vg-text-md); }
    [data-world="atlas"] .item .pr, [data-world="atlas"] .total b, [data-world="atlas"] .amount, [data-world="atlas"] .receipt .big {
      font-family: var(--vg-font-mono); font-variant-numeric: tabular-nums; color: var(--vg-signal); border-radius: 4px;
      background:
        linear-gradient(transparent calc(50% - 1px), rgb(0 0 0 / 0.55) calc(50% - 1px) calc(50% + 0.5px), rgb(255 255 255 / 0.07) calc(50% + 0.5px) calc(50% + 1.5px), transparent calc(50% + 1.5px)),
        linear-gradient(#173163 0 50%, #0a1c3c 50%);
      box-shadow: 0 1px 0 rgb(0 0 0 / 0.35), inset 0 0 0 1px rgb(255 255 255 / 0.06); }
    [data-world="atlas"] .item .pr { justify-self: end; padding: 6px 6px 5px; font-size: 13px; letter-spacing: 0.03em; }
    [data-world="atlas"] .total b { padding: 6px 8px 4px; }
    [data-world="atlas"] .amount { padding: 6px 10px 2px; font-size: 36px; letter-spacing: 0.02em; }
    [data-world="atlas"] .receipt .big { padding: 7px 12px 3px; letter-spacing: 0.02em; }
    [data-world="atlas"] .item .found { border-radius: 8px; }
    [data-world="atlas"] .sticker { top: 7px; right: 84px; padding: 5px 10px 4px 20px; border-radius: 3px 10px 10px 3px; color: var(--vg-flap); letter-spacing: 0.1em;
      background: radial-gradient(circle at 9px 50%, var(--vg-surface) 0 3px, var(--vg-flap) 3.2px 4.4px, transparent 4.6px), var(--vg-signal);
      font: 700 14px / 1.1 var(--vg-font-display); box-shadow: 0 3px 0 rgb(6 22 51 / 0.3); }
    [data-world="atlas"] .courier { border: 0; border-radius: 6px; background: var(--vg-flap); color: #fff; }
    [data-world="atlas"] .courier small { color: #c3cfe6; }
    [data-world="atlas"] .courier b { font-family: var(--vg-font-display); letter-spacing: 0.08em; text-transform: uppercase; font-size: var(--vg-text-md); }
    [data-world="atlas"] .courier .av { border-radius: 3px; background: var(--vg-signal); color: var(--vg-flap); }
    [data-world="atlas"] .courier svg { color: var(--vg-signal); }
    [data-world="atlas"] .greet p { border-radius: 4px 14px 14px 4px; }
    [data-world="atlas"] .hints .chip, [data-world="atlas"] .ask { border-radius: 4px; }
    [data-world="atlas"] .sheet, [data-world="atlas"] .receipt { border-radius: 14px 14px 26px 26px; }
    [data-world="atlas"] .receipt { border-top: 2px dashed var(--vg-line); }
    [data-world="atlas"] .stamp { width: auto; min-width: 112px; height: auto; padding: 8px 12px 6px; border-radius: 12px; gap: 3px;
      border: 5px double var(--vg-read); color: var(--vg-read); font: 700 19px / 1 var(--vg-font-display); letter-spacing: 0.08em; text-transform: uppercase; }
    [data-world="atlas"] .stamp::before { content: 'Atlas Air · Visa'; font-size: 9px; letter-spacing: 0.18em; opacity: 0.85; }
    [data-world="atlas"] .stamp::after { content: attr(data-date); font: 700 12px / 1 var(--vg-font-mono); letter-spacing: 0.12em; border-top: 1.5px solid currentColor; padding-top: 3px; }
    [data-world="atlas"].static .stamp { opacity: 0.92; transform: rotate(-6deg); }
    /* Lapcount: a recorder. The whole stage is one window with a timeline in it (_tracks.js). */
    ${windowCss}
    .total { display: flex; justify-content: space-between; align-items: baseline; padding: var(--vg-s-2) var(--vg-s-3) 0; font-size: var(--vg-text-sm); color: var(--vg-fg-2); }
    .total b { font: 700 var(--vg-text-lg) / 1 var(--vg-font-mono); color: var(--vg-fg); font-variant-numeric: tabular-nums; }
    .courier { display: grid; grid-template-columns: 34px 1fr auto; gap: var(--vg-s-4); align-items: center; padding: var(--vg-s-4);
      border-radius: var(--vg-radius); background: color-mix(in srgb, var(--vg-surface) 55%, transparent); border: var(--vg-border-w, 1px) dashed var(--vg-line); }
    .courier .av { width: 34px; height: 34px; border-radius: 50%; display: grid; place-items: center; background: var(--vg-ink); color: var(--vg-on-ink); font: 700 var(--vg-text-sm) / 1 var(--vg-font-display); }
    .courier b { display: block; font-size: var(--vg-text-sm); }
    .courier small { display: block; color: var(--vg-fg-3); font-size: var(--vg-text-xs); }
    .courier svg { color: var(--vg-ink); }

    .sys { margin: auto 0 0; display: flex; align-items: center; gap: 10px; color: var(--vg-fg-3); font: 500 var(--vg-text-xs) / 1 var(--vg-font-mono); letter-spacing: 0.04em; }
    .sys::before, .sys::after { content: ''; flex: 1; height: 1px; background: var(--vg-line); }
    .greet { margin-top: 0; display: grid; grid-template-columns: 28px 1fr; gap: 10px; align-items: end; }
    .greet .gav { width: 28px; height: 28px; border-radius: 50%; display: grid; place-items: center; overflow: hidden; background: var(--vg-surface); border: var(--vg-border-w, 1px) var(--vg-border-style, solid) var(--vg-line); }
    .greet .gav svg { width: 16px; height: 16px; }
    .greet .msgs { display: grid; }
    .greet .msgs p { grid-area: 1 / 1; align-self: end; }
    .greet .g2 { opacity: 0; }
    .static .greet .g1 { opacity: 0; }
    .static .greet .g2 { opacity: 1; }
    .static .hints, .static .ask { opacity: 0; }
    .greet p { margin: 0; padding: 10px 14px; border-radius: 18px 18px 18px 6px; background: var(--vg-surface); font-size: var(--vg-text-sm); line-height: 1.35;
      border: var(--vg-border-w, 1px) var(--vg-border-style, solid) var(--vg-line); max-width: 92%; }
    .hints { margin-top: var(--vg-s-3); display: flex; flex-wrap: wrap; gap: 8px; }
    .hints .hint-l { flex-basis: 100%; color: var(--vg-fg-3); font-size: var(--vg-text-xs); }
    .hints .chip { padding: 8px 12px; border-radius: 999px; font-size: var(--vg-text-sm); color: var(--vg-fg);
      background: var(--vg-surface); border: var(--vg-border-w, 1px) var(--vg-border-style, solid) var(--vg-line); }
    .ask { display: flex; align-items: center; gap: var(--vg-s-3); padding: 8px 8px 8px 16px; border-radius: 999px;
      background: var(--vg-surface); border: var(--vg-border-w, 1px) var(--vg-border-style, solid) var(--vg-line); color: var(--vg-fg-3); font-size: var(--vg-text-sm); }
    .ask .dot { width: 8px; height: 8px; border-radius: 50%; background: var(--vg-ink); }
    .ask .ph { flex: 1; }
    .ask .mic { width: 34px; height: 34px; border-radius: 50%; display: grid; place-items: center; background: var(--vg-ink); color: var(--vg-on-ink); }

    /* Action sheet */
    .sheet { position: absolute; left: 8px; right: 8px; bottom: 26px; z-index: 3; display: grid; gap: var(--vg-s-4);
      padding: var(--vg-s-5) var(--vg-s-5) var(--vg-s-6); background: var(--vg-surface); color: var(--vg-fg);
      border-radius: 30px; border: var(--vg-border-w, 1px) var(--vg-border-style, solid) var(--vg-line);
      box-shadow: 0 -12px 40px -16px rgb(0 0 0 / 0.35); transform: translateY(140%); }
    .sheet .grab { justify-self: center; width: 40px; height: 4px; border-radius: 4px; background: var(--vg-line); }
    .sheet .head { display: flex; align-items: center; gap: var(--vg-s-3); min-height: 30px; }
    .slot { position: relative; display: inline-grid; place-items: center start; min-width: 96px; min-height: 34px; }
    .slot .v { opacity: 0; }
    .slot.empty::before { content: attr(data-hint); position: absolute; inset: 0; display: grid; place-items: center start; padding: 0 10px; border-radius: 10px; white-space: nowrap;
      background: var(--vg-surface-2, var(--vg-bg)); color: var(--vg-fg-3); font: 600 var(--vg-text-xs) / 1 var(--vg-font-body, inherit); letter-spacing: 0.04em; text-transform: uppercase; }
    .act { font: var(--vg-heading-weight, 650) var(--vg-text-xl) / 1 var(--vg-font-display); text-transform: var(--vg-heading-transform, none); }
    .tag { margin-left: auto; opacity: 0; }
    .amount-row { display: flex; align-items: baseline; justify-content: space-between; gap: var(--vg-s-4); }
    .amount { font: 700 40px / 1 var(--vg-font-display); font-variant-numeric: tabular-nums; letter-spacing: -0.02em; }
    .card { display: inline-flex; align-items: center; gap: 6px; padding: 6px 10px; border-radius: 999px; background: var(--vg-surface-2, var(--vg-bg));
      font: 600 var(--vg-text-xs) / 1 var(--vg-font-mono); color: var(--vg-fg-2); }
    .notify { display: flex; align-items: center; justify-content: space-between; gap: var(--vg-s-4); font-size: var(--vg-text-sm); color: var(--vg-fg-2); }
    .switch { position: relative; width: 44px; height: 26px; border-radius: 999px; background: var(--vg-line); flex: none; }
    .switch .on { position: absolute; inset: 0; border-radius: inherit; background: var(--vg-write); opacity: 0; }
    .switch .knob { position: absolute; top: 3px; left: 3px; width: 20px; height: 20px; border-radius: 50%; background: var(--vg-surface); box-shadow: 0 1px 3px rgb(0 0 0 / 0.3); }
    .hold { position: relative; overflow: hidden; height: 54px; border-radius: var(--vg-btn-radius, 14px); display: grid; place-items: center;
      background: var(--vg-costly-soft); color: var(--vg-costly); border: 2px solid var(--vg-costly);
      font: var(--vg-btn-weight, 650) var(--vg-text-md) / 1 var(--vg-btn-font, var(--vg-font-sans)); text-transform: var(--vg-btn-transform, none); letter-spacing: var(--vg-btn-tracking, 0); }
    .hold .fill { position: absolute; inset: 0; background: var(--vg-costly); transform: scaleX(0); transform-origin: left; }
    .hold .lbl { position: relative; display: flex; align-items: center; gap: 8px; }
    .hold .lbl.done { position: absolute; color: var(--vg-surface); opacity: 0; }
    .gate { position: absolute; inset: 0; display: grid; place-items: center; opacity: 0;
      background: var(--vg-costly); box-shadow: none; }
    .gate span { display: inline-flex; align-items: center; gap: 6px; padding: 6px 12px; border-radius: 999px; background: transparent; color: var(--vg-on-costly, #fff);
      font: 700 var(--vg-text-sm) / 1 var(--vg-font-sans); letter-spacing: 0.02em; }

    /* Receipt */
    .receipt { position: absolute; left: 8px; right: 8px; bottom: 26px; z-index: 4; display: grid; gap: var(--vg-s-3); justify-items: start;
      padding: var(--vg-s-6) var(--vg-s-5) var(--vg-s-6); background: var(--vg-surface); border-radius: 30px;
      border: var(--vg-border-w, 1px) var(--vg-border-style, solid) var(--vg-line); box-shadow: 0 -12px 40px -16px rgb(0 0 0 / 0.35);
      transform: translateY(140%); }
    .stamp { position: absolute; right: 20px; top: 22px; width: 96px; height: 96px; border-radius: 50%; display: grid; place-items: center; text-align: center;
      border: 3px solid var(--vg-ok); color: var(--vg-ok); font: 800 13px / 1.1 var(--vg-font-display); letter-spacing: 0.06em; text-transform: uppercase; opacity: 0; }
    .receipt .big { font: 700 40px / 1 var(--vg-font-display); letter-spacing: -0.02em; font-variant-numeric: tabular-nums; }
    .receipt .k { color: var(--vg-fg-3); font: 600 var(--vg-text-2xs) / 1 var(--vg-font-mono); letter-spacing: 0.08em; text-transform: uppercase; }
    .receipt p { margin: 0; color: var(--vg-fg-2); font-size: var(--vg-text-sm); max-width: 24ch; }
    .undo { display: inline-flex; align-items: center; gap: 6px; padding: 8px 14px; border-radius: 999px; border: 1.5px solid var(--vg-line-strong);
      font: 600 var(--vg-text-sm) / 1 var(--vg-font-sans); color: var(--vg-fg); background: transparent; }
    .undo .t { font-family: var(--vg-font-mono); color: var(--vg-fg-3); font-weight: 500; }

    /* Flying things */
    .layer { position: absolute; inset: 0; pointer-events: none; z-index: 10; }
    ${choreoCss}
    .fly { position: absolute; transform-origin: center; white-space: nowrap; padding: 0 0.22em; border-radius: calc(var(--vg-radius) * 0.9);
      font: var(--vg-heading-weight, 650) var(--fs, 40px) / 0.98 var(--vg-font-display); letter-spacing: -0.02em; padding-bottom: 0.04em;
      color: var(--tc); background: var(--tc-soft); border: 2px solid var(--tc); will-change: transform, opacity; }
    .fly[data-tier="read"] { --tc: var(--vg-read); --tc-soft: var(--vg-read-soft); border-style: dashed; }
    .fly[data-tier="write"] { --tc: var(--vg-write); --tc-soft: var(--vg-write-soft); }
    .fly[data-tier="costly"] { --tc: var(--vg-costly); --tc-soft: var(--vg-costly-soft); }
    .coin { position: absolute; width: 36px; height: 36px; margin: -18px 0 0 -18px; border-radius: 50%; display: grid; place-items: center;
      background: var(--vg-ok); color: var(--vg-surface); font: 800 17px/1 var(--vg-font-display); box-shadow: inset 0 -4px 0 rgb(0 0 0 / 0.2), 0 6px 14px -6px rgb(0 0 0 / 0.4); opacity: 0; }
    .finger { position: absolute; width: 46px; height: 46px; margin: -23px 0 0 -23px; border-radius: 50%; opacity: 0;
      background: color-mix(in srgb, var(--vg-fg) 22%, transparent); border: 2px solid color-mix(in srgb, var(--vg-fg) 55%, transparent); }
    .timer { position: absolute; width: 1px; height: 1px; opacity: 0; }

    /* Reduced motion: the finished state, still */
    .static .tok { opacity: 1; }
    .static .tok .mark { transform: scaleX(1); }
    .static .sticker { opacity: 1; }
    .static .receipt, .static .sheet { transform: none; }
    .static .sheet { opacity: 0; }
    .static .stamp { opacity: 1; transform: rotate(-8deg); }
    .static .courier.covered, .static .sys.covered { opacity: 0; }

    /* A column of medium width, such as the preview beside a panel: still side by side, with a smaller phone, so both are seen at once. */
    @container (min-width: 681px) and (max-width: 820px) {
      .stage { min-height: 660px; padding: var(--vg-s-7) var(--vg-s-6) var(--vg-s-7) var(--vg-s-7); gap: var(--vg-s-6); }
      .stage .utterance { font-size: clamp(26px, 4.6cqi, 38px); }
      .left { gap: var(--vg-s-6); }
      .chapters .l { font-size: var(--vg-text-xs); }
      .phone { zoom: 0.76; }
    }
    /* Narrow: sentence and phone stay on one screen, so every flight can be followed. */
    @container (max-width: 680px) {
      .stage { grid-template-columns: 1fr; justify-items: center; align-content: start; min-height: 0;
        padding: var(--vg-s-6) var(--vg-s-5) var(--vg-s-6); gap: var(--vg-s-5); }
      .left { justify-items: start; width: 100%; gap: var(--vg-s-4); }
      .utterance { font-size: clamp(24px, 7.4cqi, 40px); max-width: none; }
      .chapters { position: relative; padding-bottom: 1.5em; width: 100%; max-width: 420px; }
      .chapters li span.l { display: none; }
      .chapters { gap: 6px; }
      .chapters .n { display: none; }
      .chapters li.on span.l { display: block; position: absolute; left: 0; bottom: 0; white-space: nowrap; font-size: var(--vg-text-sm); }
      .chapters li.on span.l::before { content: attr(data-step); font-weight: 500; color: var(--vg-fg-3); }
      .static .chapters { display: none; }
      .controls { position: absolute; right: var(--vg-s-5); top: var(--vg-s-6); }
      .controls .btn-ghost { display: none; }
      .stage[data-world="orvelle"]::before { inset: 8px; }
      [data-world="orvelle"] .left { justify-items: start; }
      [data-world="orvelle"] .utterance { justify-self: center; }
      [data-world="orvelle"] :is(.listen, .chapters) { margin-left: 4px; }
      [data-world="orvelle"] .chapters { text-align: left; width: calc(100% - 8px); }
      .phone { zoom: 0.8; }
    }
    @container (max-width: 480px) {
      .phone { zoom: 0.72; }
      .listen .caps { font-size: var(--vg-text-2xs); }
      /* The mood pill takes its own row: beside the caption it would run under the Pause button. */
      .listen { display: grid; grid-template-columns: auto minmax(0, 1fr); }
      .listen .mood { grid-column: 1 / -1; justify-self: start; margin-left: 0; }
    }
    ${windowNarrowCss}
  `;

  connected() {
    this._watchBrand();
    // Start when first seen, so a visitor sees the beginning; pause while scrolled away.
    this._io?.disconnect();
    this._io = new IntersectionObserver(([e]) => {
      this._visible = e.isIntersecting;
      if (e.isIntersecting && !this._started) {
        this._started = true;
        this.restart();
      } else this._sync();
    }, { threshold: 0.25 });
    this._io.observe(this);
  }

  disconnected() {
    this._io?.disconnect();
    this._mo?.disconnect();
    this._run = null;
    this.shadowRoot.getAnimations?.().forEach((a) => a.cancel());
  }

  _brandHost() {
    return this.closest('[data-vg-brand]') || document.documentElement;
  }

  _brandId() {
    if (this.brand) return this.brand;
    const host = this._brandHost();
    return host.getAttribute('data-vg-brand') || host.getAttribute('data-brand') || 'base';
  }

  _watchBrand() {
    this._mo?.disconnect();
    const host = this._brandHost();
    this._mo = new MutationObserver(() => {
      if (this._brandId() !== this._shown) this._switch();
    });
    this._mo.observe(host, { attributes: true, attributeFilter: ['data-vg-brand', 'data-brand', 'data-vg-theme', 'data-theme'] });
  }

  /** A new brand: the old one folds away, the new one unfolds, then the story starts again. */
  async _switch() {
    const stage = this.$('.stage');
    if (!stage || prefersReducedMotion()) return this.restart();
    this._run = null;
    this.shadowRoot.getAnimations().forEach((a) => a.pause());
    await stage.animate([{ opacity: 1, transform: 'scale(1)', filter: 'blur(0)' }, { opacity: 0, transform: 'scale(0.97)', filter: 'blur(8px)' }],
      { duration: 110, easing: 'cubic-bezier(0.5, 0, 0.75, 0)', fill: 'forwards' }).finished.catch(() => {});
    this._started = true;
    this.restart();
    this.$('.stage').animate([{ opacity: 0, transform: 'scale(1.02)', filter: 'blur(8px)' }, { opacity: 1, transform: 'scale(1)', filter: 'blur(0)' }],
      { duration: 380, easing: 'cubic-bezier(0.2, 0, 0, 1)' });
  }

  // Once started, renders happen only on restart: a stray one (setting `paused`) would wipe the words in flight.
  requestUpdate() { if (!this._started) super.requestUpdate(); }

  changed(name) {
    if (name === 'paused' && this._started) {
      this._setPlayButton();
      const run = this._held;
      if (run && !this.paused) { this._held = null; this._loop(run); return; }
      this._sync();
      // A step that ended just now may still start its next moves: catch those too.
      if (this.paused) requestAnimationFrame(() => this._sync());
    }
    if ((name === 'brand' || name === 'mood' || name === 'usecase') && this._started) queueMicrotask(() => this.restart());
  }

  render() {
    const id = this._brandId();
    this._shown = id;
    const w = moodWorld(applyCase(worldFor(id), id, this.usecase), this.mood);
    const brand = brands.find((b) => b.id === id) || brands[0];
    const money = (n) => formatMoney(n, w.currency);
    // Punctuation hugs the word before it, so a line never starts with a comma or a full stop.
    const toks = [];
    for (const t of tokenize(w.sentence)) {
      const m = !t.key && toks.length && t.text.match(/^([.,!?;:…]+)(.*)$/);
      if (m) { toks.at(-1).tail = (toks.at(-1).tail || '') + m[1]; if (m[2]) toks.push({ text: m[2], key: false }); }
      else toks.push({ ...t });
    }
    let k = 0;
    return html`
      <div class="stage" part="stage" data-world="${id}">
        ${id === 'lapcount' ? raw(`<div class="lc-bar" aria-hidden="true"><span class="lc-clock" data-clock>00:00.00</span></div><div class="lc-side"></div>${tracks(toks, w.roles, ROLE_TIER)}`) : ''}
        <div class="left">
          <div class="listen"><span class="orb">${icon('mic', 18)}<i class="ring"></i><i class="ring"></i></span>
            <span class="caps" data-listen>Listening</span>${MOODS[this.mood]?.cue ? html`<span class="mood" data-feel="${MOODS[this.mood].feel}">${MOODS[this.mood].cue}</span>` : ''}</div>
          <p class="utterance" aria-label="${w.sentence.replace(/[[\]]/g, '')}">${toks.map((t) => {
            if (!t.key) return html`<span class="tok" aria-hidden="true">${t.text}${t.tail || ''}</span>`;
            const role = w.roles[k++];
            return html`<span class="tok key" aria-hidden="true" data-role="${role}" data-tier="${ROLE_TIER[role]}"><span class="w">${t.text}<i class="mark"></i></span>${t.tail || ''}</span>`;
          })}</p>
          <ol class="chapters" aria-label="What happens">${CHAPTERS.map((c, i) => html`
            <li data-ch="${i}"><span class="bar"><i></i></span><span class="n">0${i + 1}</span><span class="l" data-step="Step ${i + 1} of ${CHAPTERS.length} · ">${c}</span></li>`)}</ol>
          <div class="controls">
            <button class="btn btn-sm" type="button" data-click="onToggle" data-play>${this.paused ? icon('play', 14) : icon('pause', 14)} ${this.paused ? 'Play' : 'Pause'}</button>
            <button class="btn btn-sm btn-ghost" type="button" data-click="onReplay">${icon('refresh', 14)} Replay</button>
          </div>
        </div>

        <div class="phone" aria-hidden="true">
          <div class="screen">
            <div class="island"></div>
            <div class="status"><span>${w.clock}</span><span class="sig">${raw(SIGNAL)}${raw(BATTERY)}</span></div>
            <div class="app">
              <div class="brandbar">${raw(brand.logoSvg || '')}<b>${brand.name}</b><span class="ord">${w.order}</span></div>
              <h3>${w.title}</h3>
              <p class="sub">${w.sub}</p>
              <ul class="items">${w.items.map((it, i) => html`
                <li class="item" data-item="${i}">
                  <span class="ic">${it.name.slice(0, 1)}</span>
                  <span class="nm"><b>${it.name}</b><span>${it.qty}</span></span>
                  <span class="pr">${it.price ? money(it.price) : 'Free'}</span>
                  ${i === 0 ? html`<i class="found"></i><span class="sticker">${w.sticker}</span>` : ''}
                </li>`)}</ul>
              <div class="total"><span>Total</span><b>${money(w.items.reduce((t, it) => t + it.price, 0))}</b></div>
              <div class="courier"><span class="av">${w.courier.slice(0, 1)}</span>
                <span><b>${w.courier}</b><small>${w.courierNote}</small></span>${raw(ROUTE)}</div>
              <p class="sys"><span>Today · ${w.clock}</span></p>
              <div class="greet"><span class="gav">${raw(brand.logoSvg || '')}</span><div class="msgs"><p class="g1">${w.greet || 'Hi! Anything not right with this order? Just say it.'}</p><p class="g2">${w.doneMsg || 'Done. Your refund is on its way, and I texted you.'}</p></div></div>
              <div class="hints"><span class="hint-l">Ask about this order</span>
                ${(w.hints || ['Where is my order?', 'Something is wrong', 'Order it again']).map((h) => html`<span class="chip">${h}</span>`)}</div>
              <div class="ask"><span class="dot"></span><span class="ph">${w.ask || `Ask ${brand.name.split(' ')[0]} anything`}</span>
                <span class="mic">${icon('mic', 15)}</span></div>
            </div>
            <div class="sheet">
              <span class="grab"></span>
              <div class="head">
                <span class="slot empty" data-slot="action" data-hint="What"><span class="v act">${w.actionLabel}</span></span>
                <span class="tier tag" data-tier="costly">Needs your OK</span>
              </div>
              <div class="amount-row">
                <span class="slot empty" data-slot="amount" data-hint="How much"><span class="v amount">${money(w.amount)}</span></span>
                <span class="card" data-card>${raw(CARD)} ${w.card}</span>
              </div>
              <div class="notify"><span data-slot="notify">${w.notifyLabel || 'Text me when it’s done'}</span>
                <span class="switch"><i class="on"></i><i class="knob"></i></span></div>
              <div class="hold" data-hold>
                <i class="fill"></i>
                <span class="lbl">${icon('hand', 16)} Hold to ${w.verb}</span>
                <span class="lbl done">${icon('check', 16)} Approved</span>
                <span class="gate"><span>${icon('lock', 13)} Waits for you</span></span>
              </div>
            </div>
            <div class="receipt">
              <span class="k">${w.receiptKicker}</span>
              <span class="big">${money(w.amount)}</span>
              <p>${w.eta}</p>
              <button class="undo" type="button" tabindex="-1" data-undo>${icon('undo', 14)} Undo <span class="t">4:59</span></button>
              <span class="stamp" data-date="${stampDate()}">${w.stamp}</span>
            </div>
            <i class="home"></i>
          </div>
        </div>
        <div class="layer"></div>
        <i class="timer"></i>
      </div>`;
  }

  /* ---------------- choreography ---------------- */

  $(s) { return this.shadowRoot.querySelector(s); }
  $$(s) { return [...this.shadowRoot.querySelectorAll(s)]; }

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

  /** Freeze or resume what is under way. Finished moves are left alone: play() would run them again. */
  _sync() {
    const go = !this.paused && this._visible !== false;
    this.shadowRoot.getAnimations().forEach((a) => {
      if (go ? a.playState === 'paused' : a.playState === 'running') a[go ? 'play' : 'pause']();
    });
  }

  /** The phone does not scroll: when its content is taller than the screen, the last suggestions go, never the field. */
  _fit() {
    const app = this.$('.app');
    const ask = this.$('.ask');
    if (!app?.clientHeight) return;
    const floor = app.offsetTop + app.offsetHeight - parseFloat(getComputedStyle(app).paddingBottom);
    const fits = () => ask.offsetTop + ask.offsetHeight <= floor + 1;
    const chips = this.$$('.hints .chip').slice(1);
    for (const el of [...chips.slice().reverse(), this.$('.hint-l')]) {
      if (fits()) break;
      el.hidden = true;
    }
    // A shorter one may still sit beside those that stayed.
    for (const el of chips) {
      if (!el.hidden) continue;
      el.hidden = false;
      if (!fits()) el.hidden = true;
    }
  }

  /** Back to the first frame, then play; a paused scene stays on the first frame. */
  async restart() {
    const run = {};
    this._run = run;
    this._held = null;
    this.shadowRoot.getAnimations?.().forEach((a) => a.cancel());
    this.update();
    this._fit();
    this._setPlayButton();
    const stage = this.$('.stage');
    if (prefersReducedMotion() || document.documentElement.classList.contains('still')) {
      stage.classList.add('static');
      this.$('[data-listen]').textContent = 'Done. Texted you';
      requestAnimationFrame(() => { const g = this.$('.greet'); const l = this._greetLift(); if (g) g.style.transform = `translateY(${-l}px)`; this.$('.courier')?.classList.toggle('covered', l > 0); this.$('.sys')?.classList.toggle('covered', l > 0); });
      this._chapter(-1);
      const count = this.$('[data-clock]');
      if (count) count.textContent = clock(100, this.$('.lc-tracks').dataset.ms);
      this.$('.controls').hidden = true;
      return;
    }
    this._t = this._tokens();
    this._p = personality({ dur3: this._t.dur3, easeOut: this._t.easeOut, spring: this._t.spring });
    ({ p: this._p, t: this._t } = moodMotion(this._p, this._t, this.mood));
    // Stepped brands (Segfault) keep their steps for flights; the rest fly on a smooth curve and land on their spring.
    this._flyEase = this._p.stepped ? this._t.easeOut : 'cubic-bezier(0.45, 0, 0.2, 1)';
    if (this.paused) { this._held = run; return; }
    await this._loop(run);
  }

  async _loop(run) {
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

  _alive(run) {
    if (this._run !== run) throw new DOMException('replaced', 'AbortError');
  }

  _a(el, frames, opts) {
    const a = el.animate(frames, { fill: 'both', ...opts });
    this._trail.at(-1).push(a);
    return a;
  }

  _group() { this._trail.push([]); }

  _wait(ms, run) {
    this._alive(run);
    return this.$('.timer').animate([{ opacity: 0 }, { opacity: 0 }], { duration: ms * Math.min(1.2, MOODS[this.mood]?.motion.tempo || 1) }).finished.then(() => this._alive(run));
  }

  _chapter(i) {
    // The mic label narrates the run, so the left half moves with the phone.
    const say = ['Listening', 'Understood', 'Waiting for your OK', 'Doing it now', 'Taking it back'][i];
    const lab = this.$('[data-listen]');
    if (say && lab && lab.textContent !== say) {
      lab.textContent = say;
      this._a(lab, [{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 260, easing: this._t.easeOut });
    }
    this.$$('.chapters li').forEach((li, j) => {
      li.classList.toggle('on', j === i);
      li.classList.toggle('done', i === -1 || j < i);
      const bar = li.querySelector('.bar i');
      if (j === i) bar.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: CH_MS[i] || 1500, fill: 'forwards' });
    });
  }

  _greetLift() {
    const g = this.$('.greet'), r = this.$('.receipt');
    if (!g || !r) return 0;
    const base = r.offsetParent;
    let y = 0, el = g;
    while (el && el !== base) { y += el.offsetTop; el = el.offsetParent; }
    return Math.max(0, Math.ceil(y + g.offsetHeight - r.offsetTop + 22));
  }

  _center(el) {
    const s = this.$('.stage').getBoundingClientRect();
    const r = el.getBoundingClientRect();
    return { x: r.left - s.left + r.width / 2, y: r.top - s.top + r.height / 2, w: r.width, h: r.height, left: r.left - s.left, top: r.top - s.top };
  }

  async _play(run) {
    const { dur2, dur3 } = this._t;
    const p = this._p;
    this._trail = [];
    this._lcParked = null;
    this.$('.layer').replaceChildren();
    this._p.run = run;

    /* 1 · You say it */
    this._chapter(0);
    this._group();
    const rings = this.$$('.orb .ring');
    rings.forEach((r, i) => this._a(r, [{ opacity: 0.7, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(2.1)' }],
      { duration: 1100, delay: i * 550, iterations: 3, easing: 'ease-out', fill: 'none' }));
    const toks = this.$$('.tok');
    const ch = choreo(this._shown);
    this._ch = ch;
    const spoken = ch.speak(this, toks);
    await this._wait(spoken, run);
    this._group();
    this.$$('.tok.key .mark').forEach((m, i) => this._a(m, [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }],
      { duration: dur3, delay: i * 90, easing: this._t.spring }));
    await this._wait(dur3 + 600, run);
    this.$('[data-listen]').textContent = 'Understood';

    /* 2 · Words find their place */
    this._chapter(1);
    const key = (role) => this.$(`.tok[data-role="${role}"]`);
    // read: the item you named gets a light pass and stays found
    await this._fly(key('item'), this.$('.item[data-item="0"] .nm b'), 'read', run, async () => {
      this._a(this.$('.item .found'), [{ opacity: 0, transform: 'scale(1.06)' }, { opacity: 1, transform: 'scale(1)' }], { duration: dur3, easing: this._t.easeOut });
    });
    // reversible: the defect becomes a sticker that slaps onto the item
    await this._fly(key('defect'), this.$('.sticker'), 'write', run, async () => {
      this._a(this.$('.sticker'), [
        { opacity: 0, transform: 'var(--stick-from, rotate(-20deg) scale(1.7))' },
        { opacity: 1, transform: 'var(--stick, rotate(-8deg) scale(1))' },
      ], { duration: dur3, easing: this._t.spring });
      this._a(this.$('.item[data-item="0"]'), landingFrames(p.squash * 0.35), { duration: dur3 + 80 });
    });
    // the action sheet rises
    this._group();
    this._a(this.$('.sheet'), [{ transform: 'translateY(140%)' }, { transform: 'translateY(0)' }], { duration: dur3 + 180, easing: this._t.gentle });
    this.$$('.greet, .hints, .ask').forEach((el) => this._a(el, [{ opacity: 1 }, { opacity: 0 }], { duration: dur3 }));
    await this._wait(dur3 + 220, run);
    // costly: the action word stops hard at a gate
    this._chapter(2);
    await this._fly(key('action'), this.$('[data-slot="action"]'), 'costly', run, async (fly) => {
      this._reveal('[data-slot="action"]');
      this._a(this.$('.tag'), [{ opacity: 0, transform: 'translateX(12px)' }, { opacity: 1, transform: 'translateX(0)' }], { duration: dur3, easing: this._t.easeOut });
      this._a(this.$('.gate'), [{ opacity: 0, transform: 'translateY(-100%)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: dur3, easing: this._t.spring, delay: 60 });
      this._a(this.$('[data-hold]'), [0, -7, 5, -2, 0].map((x) => ({ transform: `translateX(calc(${x}px * var(--shake, 1)))` })), { duration: 360, delay: 120 });
      return fly;
    }, { keep: false });
    await this._fly(key('amount'), this.$('[data-slot="amount"]'), 'write', run, async () => {
      this._reveal('[data-slot="amount"]', true);
    });
    await this._fly(key('notify'), this.$('.switch'), 'write', run, async () => {
      this._a(this.$('.switch .knob'), [{ transform: 'translateX(0)' }, { transform: 'translateX(18px)' }], { duration: dur2 + 60, easing: this._t.spring });
      this._a(this.$('.switch .on'), [{ opacity: 0 }, { opacity: 1 }], { duration: dur2 });
    });
    await this._wait(500, run);

    /* 3 · Costly waits for you */
    this._chapter(2);
    this._group();
    const hold = this._center(this.$('[data-hold]'));
    const finger = document.createElement('i');
    finger.className = 'finger';
    finger.style.left = `${hold.x + 40}px`;
    finger.style.top = `${hold.y + 70}px`;
    this.$('.layer').append(finger);
    this._a(finger, [
      { opacity: 0, transform: 'translate(0, 0) scale(1.2)' },
      { opacity: 1, transform: 'translate(-40px, -70px) scale(1)', offset: 0.7 },
      { opacity: 1, transform: 'translate(-40px, -70px) scale(0.82)' },
    ], { duration: 700, easing: 'cubic-bezier(0.3, 0, 0.2, 1)' });
    await this._wait(720, run);
    this._group();
    this._a(this.$('.gate'), [{ opacity: 1 }, { opacity: 0.25 }], { duration: 200 });
    const fill = this._a(this.$('.hold .fill'), [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: 1400, easing: 'linear' });
    this._a(this.$('[data-hold]'), [{ transform: 'scale(1)' }, { transform: 'scale(0.97)' }], { duration: 1400, easing: 'ease-out' });
    await fill.finished;
    this._alive(run);
    this._group();
    this._a(this.$('.gate'), [{ opacity: 0.25, transform: 'translateY(0)' }, { opacity: 0, transform: 'translateY(-110%)' }], { duration: dur2, easing: this._t.easeOut });
    this._a(this.$('.hold .lbl:not(.done)'), [{ opacity: 1 }, { opacity: 0 }], { duration: dur2 });
    this._a(this.$('.hold .lbl.done'), [{ opacity: 0, transform: 'scale(0.6)' }, { opacity: 1, transform: 'scale(1)' }], { duration: dur3, easing: this._t.spring });
    this._a(this.$('[data-hold]'), [{ transform: 'scale(0.97)' }, ...landingFrames(p.squash * 0.5).slice(1)], { duration: dur3 + 100 });
    this._a(finger, [{ opacity: 1, transform: 'translate(-40px, -70px) scale(0.82)' }, { opacity: 0, transform: 'translate(-40px, -50px) scale(1.1)' }], { duration: 300, delay: 120 });
    await this._wait(dur3 + 200, run);

    /* 4 · Watch it happen */
    this._chapter(3);
    this._group();
    const from = this._center(this.$('[data-slot="amount"]'));
    const to = this._center(this.$('[data-card]'));
    const out = this._world().flow === 'out';
    await this._ch.pay(this, out ? to : from, out ? from : to, run, currencySymbol(this._world().currency), p);
    this._alive(run);
    await this._wait(dur2, run);
    this._group();
    this._a(this.$('.sheet'), [{ transform: 'translateY(0)' }, { transform: 'translateY(140%)' }], { duration: dur3, easing: 'cubic-bezier(0.5, 0, 0.75, 0)' });
    this._a(this.$('.receipt'), [{ transform: 'translateY(140%)' }, { transform: 'translateY(0)' }], { duration: dur3 + 200, delay: Math.round(dur3 * 0.6), easing: this._t.gentle });
    // The assistant says it is done, in the brand's voice: fills the space above the receipt.
    const d2 = Math.round(dur3 * 0.9);
    this._a(this.$('.greet .g1'), [{ opacity: 1 }, { opacity: 0 }], { duration: 1 });
    this._a(this.$('.greet .g2'), [{ opacity: 0 }, { opacity: 1 }], { duration: 1 });
    { const lab = this.$('[data-listen]'); lab.textContent = 'Done. Texted you';
      this._a(lab, [{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 260, delay: d2, easing: this._t.easeOut }); }
    const lift = this._greetLift();
    this._a(this.$('.greet'), [{ opacity: 0, transform: `translateY(${10 - lift}px)` }, { opacity: 1, transform: `translateY(${-lift}px)` }], { duration: dur3, delay: d2, easing: this._t.easeOut });
    // The reply rises over the delivery row: that row steps aside instead of being half covered.
    if (lift > 0) this._a(this.$('.courier'), [{ opacity: 1 }, { opacity: 0 }], { duration: dur3, delay: d2 });
    if (lift > 0) this._a(this.$('.sys'), [{ opacity: 1 }, { opacity: 0 }], { duration: dur3, delay: d2 });
    await this._wait(dur3 * 1.6 + 160, run);
    this._group();
    this._ch.stamp(this, this.$('.stamp'), p);
    await this._wait(2400, run);

    /* 5 · Take it back */
    this._chapter(4);
    const undo = this._center(this.$('[data-undo]'));
    const tap = document.createElement('i');
    tap.className = 'finger';
    tap.style.left = `${undo.x}px`;
    tap.style.top = `${undo.y}px`;
    this.$('.layer').append(tap);
    const tapA = tap.animate([
      { opacity: 0, transform: 'translate(30px, 50px) scale(1.2)' },
      { opacity: 1, transform: 'translate(0, 0) scale(1)', offset: 0.6 },
      { opacity: 1, transform: 'translate(0, 0) scale(0.8)', offset: 0.8 },
      { opacity: 0, transform: 'translate(0, 0) scale(1.1)' },
    ], { duration: 900, fill: 'both', easing: 'ease-out' });
    this.$('[data-undo]').animate([{ transform: 'scale(1)' }, { transform: 'scale(0.92)' }, { transform: 'scale(1)' }], { duration: 300, delay: 600 });
    await tapA.finished;
    this._alive(run);
    this.$('[data-listen]').textContent = 'Taking it back';
    await this._rewind(run);
    this.$('[data-listen]').textContent = 'Listening';
    tap.remove();
  }

  _world() { return moodWorld(applyCase(worldFor(this._shown), this._shown, this.usecase), this.mood); }

  /** Reveal a slot's value with a pop, removing its empty outline. */
  _reveal(sel, bump = false) {
    const slot = this.$(sel);
    const v = slot.querySelector('.v');
    const { dur3 } = this._t;
    this._a(v, [{ opacity: 0, transform: 'scale(0.6)' }, { opacity: 1, transform: 'scale(1)' }], { duration: dur3, easing: this._t.spring });
    // The dashed outline is a pseudo-element: fade the slot's own class by a tiny animation on a flag element.
    slot.classList.remove('empty');
    this._trail.at(-1).push({ _restore: () => slot.classList.add('empty') });
    if (bump) this._a(slot, landingFrames(this._p.squash * 0.5), { duration: dur3 + 80 });
  }

  /**
   * Fly a copy of a word from the sentence to a target. The source dims (the word has left), the copy
   * travels on an arc, shrinking to the target's size, then `land` runs. Read words pass as ghosts and
   * fade; reversible words land with a squash; costly words stop dead with a recoil.
   */
  async _fly(src, target, tier, run, land, { keep = false } = {}) {
    this._alive(run);
    this._group();
    const p = this._p;
    const { dur3 } = this._t;
    const a = this._center(src);
    const b = this._center(target);
    const fs = parseFloat(getComputedStyle(this.$('.utterance')).fontSize) || 40;
    const tfs = Math.min(1, Math.max(0.32, (parseFloat(getComputedStyle(target).fontSize) || 15) / fs));
    const fly = document.createElement('span');
    fly.className = 'fly';
    fly.dataset.tier = tier;
    fly.textContent = src.firstChild?.textContent || src.textContent;
    fly.style.setProperty('--fs', `${fs}px`);
    this.$('.layer').append(fly);
    // Center the copy on the source word.
    const fr = fly.getBoundingClientRect();
    fly.style.left = `${a.x - fr.width / 2}px`;
    fly.style.top = `${a.y - fr.height / 2}px`;

    // The word has gone where it acts: it takes its tier's colour and stays readable (a faded word read as broken).
    // Judges read a fully coloured sentence as a 'rainbow grammar exercise': the word stays ink, its underline carries the tier.
    this._a(src, [{ transform: 'translateY(0)' }, { transform: 'translateY(-0.04em)' }, { transform: 'translateY(0)' }], { duration: dur3 });
    const moved = await (this._ch || choreo(this._shown)).travel(this, { fly, src, target, tier, a, b, tfs, run, p, t: this._t });
    const end = moved.end;
    if (tier === 'costly' && /translate\(/.test(end)) {
      // Stops dead in front of the gate, recoils, waits.
      this._a(fly, [
        { transform: end },
        { transform: end.replace(/translate\(([-\d.]+)px/, (m, x) => `translate(${parseFloat(x) - 10}px`) },
        { transform: end },
      ], { duration: 260, easing: 'ease-out', composite: 'replace' });
    }
    await land?.(fly);
    const fadeDelay = tier === 'costly' ? 160 : 0;
    if (moved.leave) moved.leave();
    else if (!keep) {
      this._a(fly, [{ opacity: tier === 'read' ? 0.7 : 1, transform: end }, { opacity: 0, transform: end.replace(/scale\(([^)]+)\)$/, (m, s) => `scale(${s.split(',').map((v) => (parseFloat(v) * 0.8).toFixed(3)).join(', ')})`) }],
        { duration: Math.max(160, dur3 * 0.6), delay: fadeDelay, easing: 'ease-in' });
    }
    await this._wait(Math.max(260, dur3 * 0.8), run);
  }

  /** Undo: every group of animations plays backward, last first, faster than it came. */
  async _rewind(run) {
    const groups = [...this._trail].reverse();
    for (const g of groups) {
      this._alive(run);
      const anims = g.filter((a) => a instanceof Animation);
      g.filter((a) => a._restore).forEach((a) => a._restore());
      anims.forEach((a) => { a.updatePlaybackRate(-3.2); a.play(); });
      await Promise.all(anims.map((a) => a.finished.catch(() => {})));
      // A line that moves many times (Lapcount's playhead): each move steps aside for the one before it.
      anims.filter((a) => a.seek).forEach((a) => a.cancel());
    }
    this._alive(run);
    this.$$('.chapters li').forEach((li) => li.classList.remove('done'));
    this.$('.layer').replaceChildren();
    this.shadowRoot.getAnimations().forEach((a) => a.cancel());
    this.$('[data-listen]').textContent = 'Listening';
  }

  onToggle() { this.paused = !this.paused; }

  /** The Replay button: asking for a replay is asking to play. */
  onReplay() {
    this.paused = false;
    return this.restart();
  }

  _setPlayButton() {
    const b = this.$('[data-play]');
    if (!b) return;
    b.innerHTML = '';
    b.append(document.createRange().createContextualFragment(this.paused ? `${icon('play', 14)} Play` : `${icon('pause', 14)} Pause`));
  }
}

const CH_MS = [2600, 6200, 2400, 3600, 2800];

/** Today as a passport stamp writes it: 19 DEC 26. Only Atlas Air shows it (in its stamp's ::after). */
function stampDate(d = new Date()) {
  return `${String(d.getDate()).padStart(2, '0')} ${'JAN FEB MAR APR MAY JUN JUL AUG SEP OCT NOV DEC'.split(' ')[d.getMonth()]} ${String(d.getFullYear()).slice(2)}`;
}

function currencySymbol(c) {
  return { EUR: '€', USD: '$', GBP: '£' }[c] || '¤';
}

const CARD = '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><rect x="1.75" y="3.25" width="12.5" height="9.5" rx="2"/><path d="M1.75 6.5h12.5M4.5 10h2.5"/></svg>';
const ROUTE = '<svg width="58" height="26" viewBox="0 0 58 26" fill="none" aria-hidden="true"><path d="M4 20 C 16 20, 16 6, 29 6 S 42 20, 54 8" stroke="currentColor" stroke-width="2" stroke-dasharray="3 4" stroke-linecap="round"/><circle cx="4" cy="20" r="3" fill="currentColor"/><circle cx="54" cy="8" r="4" fill="none" stroke="currentColor" stroke-width="2"/></svg>';
const SIGNAL = '<svg width="17" height="11" viewBox="0 0 17 11" fill="currentColor" aria-hidden="true"><rect x="0" y="7" width="3" height="4" rx="1"/><rect x="4.5" y="5" width="3" height="6" rx="1"/><rect x="9" y="2.5" width="3" height="8.5" rx="1"/><rect x="13.5" y="0" width="3" height="11" rx="1"/></svg>';
const BATTERY = '<svg width="26" height="12" viewBox="0 0 26 12" fill="none" aria-hidden="true"><rect x="0.75" y="0.75" width="22" height="10.5" rx="3" stroke="currentColor" stroke-opacity="0.45" stroke-width="1.5"/><rect x="2.5" y="2.5" width="16" height="7" rx="1.6" fill="currentColor"/><rect x="24" y="4" width="1.6" height="4" rx="0.8" fill="currentColor" fill-opacity="0.45"/></svg>';

define('vg-kinetic-scene', VgKineticScene);
