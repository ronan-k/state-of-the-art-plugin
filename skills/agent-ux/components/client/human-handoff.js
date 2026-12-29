// <vg-human-handoff> — the assistant hands over to a person: who, how long, what they will already know,
// and the promise that the conversation is kept and nothing has to be repeated.
import { VgElement, define, html, css } from '../core/element.js';
import { icon } from '../core/icons.js';
import { clientStyles } from './_styles.js';
import { initials } from './_logic.js';

export class VgHumanHandoff extends VgElement {
  static props = {
    /** { name, role }: "Inès", "Workshop, Maison Orvelle" */
    person: Object,
    /** Expected wait in plain words: "About 4 minutes" */
    wait: String,
    /** queued | joined */
    status: { type: String, default: 'queued', reflect: true },
    /** What the person will already know, one line each */
    summary: Array,
    /** How many messages are kept for them */
    kept: { type: Number, default: 0 },
  };

  static styles = [clientStyles, css`
    .wrap { display: flex; flex-direction: column; gap: var(--vg-s-5); padding: var(--vg-s-4) var(--c-pad) var(--vg-s-7); }
    .who { display: grid; grid-template-columns: auto 1fr; gap: var(--vg-s-5); align-items: center; }
    .av {
      position: relative; display: grid; place-items: center; width: 72px; height: 72px; border-radius: 50%;
      background: var(--vg-ink); color: var(--vg-on-ink); font-family: var(--vg-font-display); font-size: var(--vg-text-xl); font-weight: 650;
      letter-spacing: 0.02em; box-shadow: var(--vg-shadow-raised);
    }
    .av::after { content: ""; position: absolute; right: 2px; bottom: 2px; width: 16px; height: 16px; border-radius: 50%; background: var(--vg-ok); border: 3px solid var(--vg-bg); }
    :host([status="queued"]) .av::after { background: var(--vg-warn); }
    .who .title { font-size: calc(var(--c-title) * 0.85); }
    .role { font-size: var(--vg-text-md); color: var(--vg-fg-2); }
    .wait { display: flex; align-items: center; justify-content: space-between; gap: var(--vg-s-5); padding: var(--vg-s-5) var(--vg-s-6); }
    .wait b { display: block; font-family: var(--vg-font-display); font-size: var(--vg-text-xl); font-weight: var(--vg-heading-weight); line-height: var(--vg-leading-tight); }
    .wait small { font-size: var(--vg-text-sm); color: var(--vg-fg-2); }
    .bars { display: flex; gap: 4px; align-items: flex-end; height: 28px; }
    .bars i { width: 6px; border-radius: 3px; background: var(--vg-ink); animation: bar calc(var(--vg-dur-3) * 3) var(--vg-ease-in-out) infinite alternate; }
    .bars i:nth-child(1) { height: 40%; } .bars i:nth-child(2) { height: 100%; animation-delay: var(--vg-dur-1); } .bars i:nth-child(3) { height: 65%; animation-delay: var(--vg-dur-2); }
    @keyframes bar { to { transform: scaleY(0.35); } }
    .bars i { transform-origin: bottom; }
    .know { padding: var(--vg-s-5) var(--vg-s-6); display: grid; gap: var(--vg-s-4); }
    .know ul { display: grid; gap: var(--vg-s-4); }
    .know li { display: grid; grid-template-columns: 22px 1fr; gap: var(--vg-s-4); font-size: var(--vg-text-md); line-height: var(--vg-leading-tight); color: var(--vg-fg); }
    .know li svg { color: var(--vg-ok); margin-top: 1px; }
    .kept { display: flex; gap: var(--vg-s-4); align-items: center; font-size: var(--vg-text-md); color: var(--vg-fg-2); }
    @media (prefers-reduced-motion: reduce) { .bars i { animation: none; } }
  `];

  render() {
    const p = this.person || {};
    const name = p.name || 'A person';
    const joined = this.status === 'joined';
    return html`
      <section class="wrap" aria-labelledby="h">
        <p class="kicker enter">${icon('user', 14)} Handing you to a person</p>
        <div class="who enter" style="--i:1">
          <span class="av" aria-hidden="true">${initials(name)}</span>
          <div>
            <h2 class="title" id="h">${joined ? `${name} is here` : `${name} will take it from here`}</h2>
            ${p.role ? html`<p class="role">${p.role}</p>` : ''}
          </div>
        </div>
        <div class="card wait enter" style="--i:2" role="status">
          <span><small>${joined ? 'Joined' : 'Expected wait'}</small><b>${joined ? 'Now' : this.wait}</b></span>
          ${joined ? html`<span class="tile ok">${icon('check', 20)}</span>` : html`<span class="bars" aria-hidden="true"><i></i><i></i><i></i></span>`}
        </div>
        ${(this.summary || []).length ? html`<div class="card know enter" style="--i:3">
          <span class="kicker">What ${name} will already know</span>
          <ul>${this.summary.map((s) => html`<li>${icon('check', 18)}<span>${s}</span></li>`)}</ul>
        </div>` : ''}
        <p class="kept enter" style="--i:4">${icon('lock', 18)}<span>Your conversation${this.kept ? ` (${this.kept} messages)` : ''} is kept. You will not have to start again.</span></p>
        <div class="actions">
          <button class="btn btn-primary cbtn" data-click="stay">${joined ? `Reply to ${name}` : 'Keep my place'}</button>
          <button class="btn btn-ghost cbtn" data-click="callback">Call me back instead</button>
        </div>
      </section>`;
  }

  stay() { this.emit('vg-stay', { status: this.status }); }
  callback() { this.emit('vg-callback'); }
}

define('vg-human-handoff', VgHumanHandoff);
