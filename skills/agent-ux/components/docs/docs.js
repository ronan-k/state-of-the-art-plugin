// Docs shell: sidebar navigation, theme switch, and <vg-specimen>, which shows a live
// example next to the exact markup that produced it.
import { VgElement, define, html, css } from '../core/element.js';
import { icon } from '../core/icons.js';

const PAGES = [
  { href: 'index.html', label: 'Overview' },
  { href: 'agent-live.html', label: 'Agent · live', note: 'plan, approve, watch' },
  { href: 'agent-after.html', label: 'Agent · after', note: 'receipts, evidence, tasks' },
  { href: 'chat.html', label: 'Chat', note: 'conversation' },
  { href: 'genui.html', label: 'GenUI', note: 'agent-driven UI' },
  { href: 'canvas.html', label: 'Canvas', note: 'artifacts, diffs, suggestions' },
  { href: 'observe.html', label: 'Observe', note: 'traces, evals, cost' },
  { href: 'presence.html', label: 'Presence', note: 'voice and state' },
  { href: 'states.html', label: 'States', note: 'loading, empty, error' },
  { href: 'motion.html', label: 'Motion', note: 'state changes' },
  { href: 'themes.html', label: 'Themes', note: 'brands, type, motion' },
  { href: '../kinetic/stage.html', label: 'Kinetic', note: 'words become action' },
  { href: '../client/gallery.html', label: 'Client', note: 'the customer’s phone' },
  { href: '../demo/index.html', label: 'Live demo', note: 'refund desk' },
];

function dedent(s) {
  const lines = s.replace(/^\s*\n/, '').replace(/\s+$/, '').split('\n');
  const pad = Math.min(...lines.filter((l) => l.trim()).map((l) => l.match(/^\s*/)[0].length));
  return lines.map((l) => l.slice(pad)).join('\n');
}

class VgSpecimen extends VgElement {
  static props = {
    name: String,
    tag: String,
    note: String,
    /** Hide the code panel by default */
    code: { type: Boolean, default: false },
    /** Stage layout: "pad" (default) or "flush" */
    stage: { type: String, default: 'pad' },
  };
  static styles = css`
    :host { display: block; margin: 0 0 var(--vg-s-8); scroll-margin-top: var(--vg-s-7); }
    header { display: flex; align-items: baseline; gap: var(--vg-s-5); margin-bottom: var(--vg-s-4); flex-wrap: wrap; }
    h3 { font: 600 var(--vg-text-lg) / var(--vg-leading-tight) var(--vg-font-display); }
    .tag { color: var(--vg-fg-3); font-size: var(--vg-text-xs); }
    .note { color: var(--vg-fg-2); font-size: var(--vg-text-sm); max-width: 70ch; margin-bottom: var(--vg-s-5); }
    .stage { border: var(--vg-border); border-radius: var(--vg-radius); background: var(--vg-bg); padding: var(--vg-s-7); }
    .stage[data-stage="flush"] { padding: 0; overflow: hidden; }
    .bar { display: flex; justify-content: flex-end; margin-top: var(--vg-s-3); }
    pre {
      margin: var(--vg-s-3) 0 0; padding: var(--vg-s-5); overflow: auto; max-height: 360px;
      border: var(--vg-border); border-radius: var(--vg-radius); background: var(--vg-surface);
      font: var(--vg-text-xs) / 1.6 var(--vg-font-mono); color: var(--vg-fg-2); tab-size: 2;
    }
  `;
  connected() {
    if (this._source == null) {
      const clone = this.cloneNode(true);
      clone.querySelectorAll('script, [data-nocode]').forEach((n) => n.remove());
      this._source = dedent(clone.innerHTML);
      if (!this.id && this.tag) this.id = this.tag;
      this.requestUpdate();
    }
  }
  render() {
    return html`
      <header>
        <h3>${this.name}</h3>
        ${this.tag ? html`<code class="tag mono">&lt;${this.tag}&gt;</code>` : ''}
      </header>
      ${this.note ? html`<p class="note">${this.note}</p>` : ''}
      <div class="stage" data-stage="${this.stage}"><slot></slot></div>
      <div class="bar">
        <button class="btn btn-ghost btn-sm" data-click="toggle" aria-expanded="${this.code ? 'true' : 'false'}">
          ${icon(this.code ? 'chevron-up' : 'chevron-down', 14)} ${this.code ? 'Hide markup' : 'Show markup'}
        </button>
      </div>
      ${this.code ? html`<pre><code>${this._source || ''}</code></pre>` : ''}
    `;
  }
  toggle() { this.code = !this.code; }
}
define('vg-specimen', VgSpecimen);

/* ---- brand (themes library, optional) ---- */
import('../themes/brand.js').then((m) => m.initBrand?.()).catch(() => {});

/* ---- theme ---- */
const stored = localStorage.getItem('vg-theme');
if (stored) document.documentElement.dataset.theme = stored;

function currentTheme() {
  return document.documentElement.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
}

/* ---- shell ---- */
function buildShell() {
  const here = location.pathname.split('/').pop() || 'index.html';
  const inDemo = location.pathname.includes('/demo/');
  const nav = document.createElement('nav');
  nav.className = 'docs-nav';
  nav.setAttribute('aria-label', 'Component libraries');
  nav.innerHTML = `
    <a class="docs-brand" href="${inDemo ? '../docs/' : ''}index.html" aria-label="Overview">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M3 12c2.5-4.5 5.5-6.8 9-6.8s6.5 2.300 9 6.800c-2.500 4.500-5.500 6.800-9 6.800S5.500 16.500 3 12z"/><path d="M12 8.500v7M8.500 12h7"/></svg>
      <span>Agent UX</span>
    </a>
    <ul>
      ${PAGES.map((p) => {
        const active = !inDemo && p.href === here;
        return `<li><a href="${p.href}" ${active ? 'aria-current="page"' : ''}><span>${p.label}</span>${p.note ? `<small>${p.note}</small>` : ''}</a></li>`;
      }).join('')}
    </ul>
    <button class="docs-theme" type="button"></button>
  `;
  const btn = nav.querySelector('.docs-theme');
  const paint = () => { btn.textContent = currentTheme() === 'dark' ? 'Light theme' : 'Dark theme'; };
  btn.addEventListener('click', () => {
    const next = currentTheme() === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    localStorage.setItem('vg-theme', next);
    paint();
  });
  paint();
  document.body.prepend(nav);

  // On-page index of specimens
  const specimens = [...document.querySelectorAll('vg-specimen[tag]')];
  const toc = document.querySelector('[data-toc]');
  if (toc && specimens.length) {
    toc.innerHTML = specimens.map((s) => `<a href="#${s.getAttribute('tag')}">${s.getAttribute('name')}</a>`).join('');
  }
}

if (document.body.hasAttribute('data-docs')) buildShell();
