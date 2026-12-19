// <vg-evidence> — what a result rests on, laid out like a lab notebook: the claim, the facts with
// their source marks, the assumptions flagged as unverified, then the sources. Curated, not a dump.
import { VgElement, define, html, css, announce } from '../core/element.js';
import { icon } from '../core/icons.js';
import { afterStyles, sourceIndex, sourcedFacts, plural } from './_after-util.js';
import './citation.js';
import './source.js';

export class VgEvidence extends VgElement {
  static props = {
    /** { claim, facts: [{ text, sourceIds }], assumptions: [{ text }], sources: Source[] } */
    evidence: Object,
    /** Facts shown before "Show all" */
    limit: { type: Number, default: 4 },
    /** Re-run in progress: disables the actions */
    rerunning: { type: Boolean, reflect: true },
  };

  static styles = [afterStyles(), css`
    .book { padding: var(--vg-s-6); display: grid; gap: var(--vg-s-6); }
    .claim { font: var(--vg-heading-weight, 650) var(--vg-text-lg) / var(--vg-leading-tight) var(--vg-font-display); max-width: 60ch; text-wrap: balance; margin-top: var(--vg-s-2); }
    .tally { font-size: var(--vg-text-xs); color: var(--vg-fg-2); margin-top: var(--vg-s-3); }
    h3 { display: flex; align-items: baseline; gap: var(--vg-s-4); margin-bottom: var(--vg-s-3); }
    h3 .n { font-weight: 500; letter-spacing: 0; text-transform: none; color: var(--vg-fg-3); font-size: var(--vg-text-xs); }

    /* Notebook lines: a narrow margin column with the entry number, then the entry */
    .lines { border-top: var(--vg-border); }
    .line {
      display: grid; grid-template-columns: 3.2ch minmax(0, 1fr); gap: var(--vg-s-5); align-items: baseline;
      padding: var(--vg-s-4) 0; border-bottom: var(--vg-border);
    }
    .ref { font-size: var(--vg-text-2xs); color: var(--vg-fg-3); }
    .text { max-width: 72ch; overflow-wrap: anywhere; }
    .nosrc { display: inline-flex; align-items: center; gap: var(--vg-s-2); margin-left: var(--vg-s-3); font-size: var(--vg-text-xs); color: var(--vg-warn); font-weight: 550; white-space: nowrap; }
    .nosrc svg { align-self: center; }

    .assume { border: 1px dashed var(--vg-line-strong); border-radius: var(--vg-radius); padding: var(--vg-s-4) var(--vg-s-5) var(--vg-s-2); background: var(--vg-bg); }
    .assume h3 { color: var(--vg-warn); margin-bottom: 0; }
    .assume h3 .caps { color: inherit; display: inline-flex; align-items: center; gap: var(--vg-s-3); }
    .assume .lines { border-top: 0; }
    .assume .line { border-bottom: 0; border-top: 1px dashed var(--vg-line); }
    .assume .line:first-child { border-top: 0; }
    .assume .text { color: var(--vg-fg-2); }

    .more { margin-top: var(--vg-s-3); }
    .sources { display: grid; gap: var(--vg-s-2); }
    .actions { display: flex; flex-wrap: wrap; gap: var(--vg-s-4); align-items: center; }
    .hint { font-size: var(--vg-text-xs); color: var(--vg-fg-2); }
    form { display: grid; gap: var(--vg-s-4); }
    form label { font-size: var(--vg-text-sm); font-weight: 550; }
    form .err { color: var(--vg-fail); font-size: var(--vg-text-xs); }
    .sent { display: flex; gap: var(--vg-s-4); align-items: baseline; font-size: var(--vg-text-sm); color: var(--vg-fg-2); }
    .sent q { color: var(--vg-fg); quotes: "“" "”"; }
    @container (max-width: 420px) { .book { padding: var(--vg-s-5); } .line { gap: var(--vg-s-4); } }
  `];

  constructor() {
    super();
    this._all = false;
    this._challenging = false;
    this._challenge = '';
    this._sent = '';
    this._err = false;
  }

  changed(name) {
    if (name === 'evidence') { this._all = false; this._sent = ''; }
  }

  render() {
    const ev = this.evidence;
    if (!ev || (!ev.claim && !(ev.facts || []).length)) {
      return html`<div class="panel book"><p class="empty"><strong>No evidence recorded</strong>This result was produced without sources. Treat it as unverified.</p></div>`;
    }
    const facts = ev.facts || [];
    const assumptions = ev.assumptions || [];
    const sources = ev.sources || [];
    const idx = sourceIndex(sources);
    const byId = Object.fromEntries(sources.map((s) => [s.id, s]));
    const limit = Math.max(1, this.limit || 4);
    const shown = this._all ? facts : facts.slice(0, limit);
    const hidden = facts.length - shown.length;
    const sourced = sourcedFacts(ev);

    return html`
      <section class="panel book" aria-label="Evidence">
        <header>
          <p class="caps">Evidence for</p>
          <p class="claim">${ev.claim}</p>
          <p class="tally">${plural(facts.length, 'fact')}, ${sourced} with a source · ${assumptions.length ? `${plural(assumptions.length, 'assumption')} not verified` : 'no assumptions'} · ${plural(sources.length, 'source')}</p>
        </header>

        <div>
          <h3><span class="caps">Facts</span><span class="n">checked against a source</span></h3>
          ${facts.length
            ? html`<ol class="lines">
                ${shown.map((f, i) => {
                  const cites = (f.sourceIds || []).filter((id) => idx[id]);
                  return html`<li class="line" data-key="f${i}">
                    <span class="ref mono" aria-hidden="true">F${i + 1}</span>
                    <span class="text">${f.text}
                      ${cites.map((id) => html`<vg-citation data-key="c${id}" index="${idx[id]}" source="${JSON.stringify(byId[id])}"></vg-citation>`)}
                      ${cites.length ? '' : html`<span class="nosrc">${icon('alert', 12)} No source</span>`}
                    </span>
                  </li>`;
                })}
              </ol>
              ${facts.length > limit
                ? html`<button class="btn btn-ghost btn-sm more" data-click="toggleAll" aria-expanded="${this._all ? 'true' : 'false'}">
                    ${icon(this._all ? 'chevron-up' : 'chevron-down', 14)} ${this._all ? `Show the first ${limit} only` : `Show ${plural(hidden, 'more fact')}`}
                  </button>`
                : ''}`
            : html`<p class="empty">No fact was checked against a source.</p>`}
        </div>

        ${assumptions.length
          ? html`<div class="assume">
              <h3><span class="caps">${icon('circle-dash', 14)} Assumptions</span><span class="n">not verified: the result changes if one is wrong</span></h3>
              <ol class="lines">
                ${assumptions.map((a, i) => html`<li class="line"><span class="ref mono" aria-hidden="true">A${i + 1}</span><span class="text">${a.text}</span></li>`)}
              </ol>
            </div>`
          : ''}

        <div>
          <h3><span class="caps">Sources</span><span class="n">${sources.length}</span></h3>
          ${sources.length
            ? html`<ol class="sources">${sources.map((s, i) => html`<li data-key="s${s.id}"><vg-source compact index="${i + 1}" source="${JSON.stringify(s)}"></vg-source></li>`)}</ol>`
            : html`<p class="empty">No sources. Nothing above can be checked.</p>`}
        </div>

        ${this._challenging
          ? html`<form data-submit="sendChallenge" novalidate>
              <label for="ch">What looks wrong?</label>
              <textarea id="ch" class="field" rows="3" data-input="typeChallenge" data-keydown="challengeKey" aria-invalid="${this._err ? 'true' : 'false'}" aria-describedby="${this._err ? 'ch-err' : 'ch-hint'}"
                placeholder="The delivery date is the carrier's estimate, not the scan.">${this._challenge}</textarea>
              ${this._err ? html`<p class="err" id="ch-err">Say what to check before sending.</p>` : html`<p class="hint" id="ch-hint">The agent re-checks this point and answers with its sources.</p>`}
              <div class="actions">
                <button class="btn btn-primary" type="submit">Send challenge</button>
                <button class="btn btn-ghost" type="button" data-click="cancelChallenge">Cancel</button>
              </div>
            </form>`
          : html`<div class="actions">
              <button class="btn" data-click="openChallenge">${icon('flag', 14)} Challenge</button>
              <button class="btn" data-click="rerun" aria-disabled="${this.rerunning ? 'true' : 'false'}">${icon('refresh', 14)} ${this.rerunning ? 'Re-running' : 'Re-run'}</button>
              ${this._sent ? html`<span class="sent">${icon('check', 14)} <span>Challenge sent: <q>${this._sent}</q></span></span>` : ''}
            </div>`}
      </section>
    `;
  }

  updated() {
    if (this._focus) {
      const el = this.$(this._focus);
      this._focus = null;
      el?.focus();
    }
  }

  toggleAll() {
    this._all = !this._all;
    this.requestUpdate();
    if (this._all) announce(`Showing all ${(this.evidence.facts || []).length} facts`);
  }

  openChallenge() {
    this._challenging = true;
    this._err = false;
    this._focus = '#ch';
    this.requestUpdate();
  }

  cancelChallenge() {
    this._challenging = false;
    this._challenge = '';
    this._focus = '[data-click="openChallenge"]';
    this.requestUpdate();
  }

  typeChallenge(e) {
    this._challenge = e.target.value;
    if (this._err && this._challenge.trim()) { this._err = false; this.requestUpdate(); }
  }

  challengeKey(e) {
    if (e.key === 'Escape') { e.preventDefault(); this.cancelChallenge(); }
    else if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); this.sendChallenge(e); }
  }

  sendChallenge(e) {
    e.preventDefault();
    const text = this._challenge.trim();
    if (!text) {
      this._err = true;
      this._focus = '#ch';
      this.requestUpdate();
      return;
    }
    if (this.emit('vg-evidence-challenge', { text, claim: this.evidence?.claim }, { cancelable: true })) {
      this._sent = text;
      this._challenging = false;
      this._challenge = '';
      this._focus = '[data-click="openChallenge"]';
      announce('Challenge sent');
      this.requestUpdate();
    }
  }

  rerun() {
    if (this.rerunning) return;
    if (this.emit('vg-evidence-rerun', { claim: this.evidence?.claim }, { cancelable: true })) {
      this.rerunning = true;
      announce('Re-running with the same sources');
    }
  }
}

define('vg-evidence', VgEvidence);
