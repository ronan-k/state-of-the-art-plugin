// <vg-file-field> — choose files or drop them. Each one keeps its line: a preview, its size, how far it has got, a way out.
// The component does not upload: it hands the files over (vg-files-add) and shows the progress the host reports.
import { define, html, css, announce, nextId } from '../core/element.js';
import { icon } from '../core/icons.js';
import { glyph } from './_icons.js';
import { VgField, fieldStyles } from './_field.js';
import { fileProblem, acceptWords, bytes } from './_logic.js';
import { play, motionOff, snappy, staggerMs, leave, glide, tokenPx, bounce } from './_util.js';
import { word, speaker, langOf } from './_words.js';

const safeImage = (url) => (/^(blob:|https?:\/\/|\/|\.{0,2}\/|data:image\/(png|jpeg|gif|webp|avif|svg\+xml)[;,])/i.test(String(url || '')) ? url : '');
const kindOf = (f) => (/^image\//.test(f.type || '') || /\.(png|jpe?g|gif|webp|avif|heic)$/i.test(f.name || '') ? 'image' : 'file');

export class VgFileField extends VgField {
  static props = {
    /** What the files are: "Photo of the parcel" */
    label: String,
    /** Key in events and in a surrounding form */
    name: { type: String, reflect: true },
    /** [{ id, name, size, type?, url?, status: 'ready'|'uploading'|'done'|'failed', progress?, error? }] */
    files: Array,
    /** Kinds accepted, as the browser reads them: "image/*,.pdf" */
    accept: String,
    /** Largest file in bytes (0: no limit) */
    maxSize: Number,
    /** Several files may be added */
    multiple: Boolean,
    /** Text of the button. Empty: "Choose a file", in the language of the page. */
    button: String,
    /** One line of help above the tray */
    hint: String,
    /** What is wrong, in words */
    error: String,
    /** Say "(optional)" after the label */
    optional: Boolean,
    /** Seen, not changed */
    disabled: { type: Boolean, reflect: true },
    /** { optional?: string, chooseFile?: string, atMost?: string, anyFile?: string, letGo?: string, dropOne?: string, dropMany?: string, files?: string, partOf?: string, added?: string, failed?: string, tryAgain?: string, stop?: string, remove?: string, fileAdded?: string, addedAll?: string, removedAll?: string, notAccepted?: string, tooLarge?: string, image?: string, video?: string, audio?: string, pdf?: string, kindOf?: string, or?: string, units?: string } The words the part says itself, to replace some. French is built in, with `lang="fr"`. */
    labels: Object,
  };

  static styles = [fieldStyles, css`
    .tray {
      position: relative; display: flex; flex-wrap: wrap; align-items: center; gap: var(--vg-s-4) var(--vg-s-5); padding: var(--vg-s-6);
      border-radius: var(--vg-field-radius, var(--vg-radius)); background: var(--vg-surface); color: var(--vg-fg-2); font-size: var(--vg-text-sm);
      transition: background-color var(--vg-dur-2) var(--vg-ease-out);
    }
    .edge { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; overflow: visible; }
    .edge rect { fill: none; stroke: var(--vg-line-strong); stroke-width: max(1.5px, var(--vg-border-w, 1px)); stroke-dasharray: 7 5; transition: stroke var(--vg-dur-1) var(--vg-ease-out); }
    .tray:hover .edge rect { stroke: var(--vg-fg-2); }
    .tray[data-over] { background: var(--vg-ink-soft); color: var(--vg-fg); }
    .tray[data-over] .edge rect { stroke: var(--vg-ink); animation: march calc(var(--vg-dur-3) * 1.5) linear infinite; }
    @keyframes march { to { stroke-dashoffset: -12; } }
    .tray[data-bad] .edge rect { stroke: var(--vg-fail); }
    .tile {
      flex: none; display: grid; place-items: center; width: 44px; height: 44px; border-radius: min(var(--vg-radius), 14px); background: var(--vg-ink-soft); color: var(--vg-ink);
      transition: transform var(--vg-spring-snappy-dur, var(--vg-dur-2)) var(--vg-spring-snappy, var(--vg-ease-out));
    }
    .tray[data-over] .tile { transform: translateY(calc(var(--vg-enter-distance, 8px) * -0.75)); background: var(--vg-ink); color: var(--vg-on-ink); }
    .say { flex: 1 1 14ch; min-width: 0; line-height: 1.35; }
    .say b { display: block; color: var(--vg-fg); font-weight: 600; font-size: var(--vg-text-md); }
    .tray .btn { flex: 0 1 auto; min-width: 0; height: auto; min-height: calc(var(--vg-control-h) + 4px); white-space: normal; }
    .pick { position: absolute; width: 1px; height: 1px; opacity: 0; pointer-events: none; }

    .rows { display: grid; }
    .rows:empty { display: none; }
    .row1 {
      position: relative; display: grid; grid-template-columns: 36px minmax(0, 1fr) auto; align-items: center; gap: 0 var(--vg-s-5); padding: var(--vg-s-4) 0; border-bottom: var(--vg-border);
    }
    .row1:last-child { border-bottom: 0; padding-bottom: 0; }
    .th { width: 36px; height: 36px; display: grid; place-items: center; overflow: hidden; border-radius: min(var(--vg-radius-sm), 10px); background: var(--vg-surface-2); color: var(--vg-fg-2); }
    .th img { width: 100%; height: 100%; object-fit: cover; }
    .nm { font-size: var(--vg-text-md); font-weight: 550; line-height: 1.3; }
    .st { display: flex; align-items: center; gap: var(--vg-s-2); font-size: var(--vg-text-xs); color: var(--vg-fg-2); font-variant-numeric: tabular-nums; }
    .st[data-s="done"] { color: var(--vg-ok); }
    .st[data-s="failed"] { color: var(--vg-fail); font-weight: 550; }
    .st > span { overflow-wrap: anywhere; }
    .meter { grid-column: 2 / -1; height: 4px; margin-top: var(--vg-s-3); overflow: hidden; border-radius: var(--vg-radius-pill); background: var(--vg-surface-2); box-shadow: inset 0 0 0 1px var(--vg-line); }
    .meter i { display: block; height: 100%; background: var(--vg-ink); border-radius: inherit; transform-origin: left; transition: transform var(--vg-dur-3) var(--vg-ease-out); }
    .acts { display: flex; }
  `];

  connected() {
    const files = (e) => !this.disabled && [...(e.dataTransfer?.types || [])].includes('Files');
    let depth = 0;
    this._dnd = {
      dragenter: (e) => { if (!files(e)) return; e.preventDefault(); depth++; this._over(true); },
      dragover: (e) => { if (files(e)) { e.preventDefault(); e.dataTransfer.dropEffect = 'copy'; } },
      dragleave: () => { depth = Math.max(0, depth - 1); if (!depth) this._over(false); },
      drop: (e) => { if (!files(e)) return; e.preventDefault(); depth = 0; this._over(false); this._take([...e.dataTransfer.files], { x: e.clientX, y: e.clientY }); },
    };
    for (const [k, fn] of Object.entries(this._dnd)) this.addEventListener(k, fn);
  }
  disconnected() {
    for (const [k, fn] of Object.entries(this._dnd || {})) this.removeEventListener(k, fn);
    for (const u of this._urls || []) URL.revokeObjectURL(u);
    this._urls = [];
  }

  _over(on) { if (this._isOver !== on) { this._isOver = on; this.requestUpdate(); } }
  get _says() { return speaker(langOf(this), this.labels); }
  get _list() { return (Array.isArray(this.files) ? this.files : []).filter(Boolean); }

  render() {
    const kinds = acceptWords(this.accept, this._says);
    const limit = this.maxSize > 0 ? word(this, 'atMost', { size: bytes(this.maxSize, this._says) }) : '';
    const rules = [kinds && kinds.charAt(0).toUpperCase() + kinds.slice(1), limit].filter(Boolean).join(', ');
    return html`
      <div class="f">
        ${this._label()}
        ${this._hint()}
        <div class="tray" part="tray" ${this._isOver ? 'data-over' : ''} ${this._bad ? 'data-bad' : ''}>
          <svg class="edge" aria-hidden="true"><rect x="1" y="1" width="calc(100% - 2px)" height="calc(100% - 2px)" style="width: calc(100% - 2px); height: calc(100% - 2px); rx: min(var(--vg-field-radius, var(--vg-radius)), 30px)"/></svg>
          <span class="tile">${glyph(/^image/.test(this.accept || '') ? 'image' : 'upload', 20)}</span>
          <span class="say"><b>${word(this, this._isOver ? 'letGo' : this.multiple ? 'dropMany' : 'dropOne')}</b>${rules || word(this, 'anyFile')}</span>
          <button type="button" class="btn" ${this.disabled ? 'disabled' : ''} data-click="onOpen">${this.button || word(this, 'chooseFile')}</button>
          <input class="pick" id="${this._uid}-in" type="file" tabindex="-1" ${this.accept ? html`accept="${this.accept}"` : ''} ${this.multiple ? 'multiple' : ''} ${this._aria} data-change="onChoose">
        </div>
        ${this._notes()}
        <ul class="rows" aria-label="${word(this, 'files')}">${this._list.map((f) => this._row(f))}</ul>
      </div>`;
  }

  _row(f) {
    const src = safeImage(f.url);
    const pct = Math.round(Math.min(1, Math.max(0, Number(f.progress) || 0)) * 100);
    const up = f.status === 'uploading';
    return html`
      <li class="row1" data-key="f-${f.id}">
        <span class="th">${src ? html`<img src="${src}" alt="">` : glyph(kindOf(f), 18)}</span>
        <span class="grow">
          <span class="nm truncate" style="display: block" title="${f.name}">${f.name}</span>
          <span class="st" data-s="${f.status || 'ready'}">${f.status === 'done' ? icon('check', 13) : f.status === 'failed' ? icon('alert', 13) : ''}<span>${f.status === 'failed' ? f.error || word(this, 'failed') : up ? word(this, 'partOf', { pct, size: bytes(f.size, this._says) }) : [bytes(f.size, this._says), f.status === 'done' ? word(this, 'added') : ''].filter(Boolean).join(', ')}</span></span>
        </span>
        <span class="acts">
          ${f.status === 'failed' && !f.refused ? html`<button type="button" class="btn btn-ghost btn-icon" aria-label="${word(this, 'tryAgain', { name: f.name })}" data-id="${f.id}" data-click="onRetry">${icon('refresh')}</button>` : ''}
          ${this.disabled ? '' : html`<button type="button" class="btn btn-ghost btn-icon" aria-label="${word(this, up ? 'stop' : 'remove', { name: f.name })}" data-id="${f.id}" data-click="onRemove">${icon('x')}</button>`}
        </span>
        ${up ? html`<span class="meter" role="progressbar" aria-label="${f.name}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}"><i style="transform: scaleX(${pct / 100})"></i></span>` : ''}
      </li>`;
  }

  onOpen() { this.$('.pick').click(); }
  onChoose(e, el) { this._take([...el.files]); el.value = ''; }

  _take(list, at = null) {
    if (!list.length) return;
    const given = this.multiple ? list : list.slice(0, 1);
    this._urls = this._urls || [];
    const items = given.map((file) => {
      const problem = fileProblem(file, { accept: this.accept, maxSize: this.maxSize }, this._says);
      const item = { id: nextId('file'), name: file.name, size: file.size, type: file.type, status: problem ? 'failed' : 'ready', error: problem, refused: !!problem, progress: 0 };
      if (!problem && /^image\/(png|jpeg|gif|webp|avif)$/.test(file.type)) { item.url = URL.createObjectURL(file); this._urls.push(item.url); }
      return item;
    });
    const good = items.map((it, i) => ({ id: it.id, file: given[i] })).filter((_, i) => !items[i].refused);
    if (good.length && !this.emit('vg-files-add', { name: this.name, files: good }, { cancelable: true })) return;
    this._touched();
    glide(this.shadowRoot, '.row1', () => { this.files = this.multiple ? [...this._list, ...items] : items; this.update(); }, this);
    if (!motionOff(this)) {
      const travels = tokenPx(this, '--vg-enter-distance', 8) > 0;
      const tile = at ? { left: at.x, top: at.y } : this.$('.tile').getBoundingClientRect();
      items.forEach((it, i) => {
        // The preview leaves from where the file was let go; the words of its line just appear.
        const row = this.$(`[data-key="f-${it.id}"]`);
        const th = row.querySelector('.th');
        const r = th.getBoundingClientRect();
        const s = snappy(this);
        const delay = staggerMs(this, i, 1.5);
        play(row, [{ opacity: 0 }, { opacity: 1 }], { duration: s.duration, easing: s.easing, delay, fill: 'backwards' });
        if (travels) play(th, [{ translate: `${tile.left - r.left}px ${tile.top - r.top}px`, scale: '1.25' }, { translate: '0 0', scale: '1' }], { duration: s.duration * 1.4, easing: s.easing, delay, fill: 'backwards' });
      });
    }
    const bad = items.filter((x) => x.refused);
    announce(bad.length ? bad.map((x) => `${x.name}: ${x.error}`).join('. ') : word(this, 'addedAll', { names: items.map((x) => x.name).join(', ') }));
  }

  /** Report progress or an outcome for one file: `setFile(id, { status: 'uploading', progress: 0.4 })`. */
  setFile(id, patch) {
    const was = this._list.find((f) => f.id === id);
    if (!was) return;
    this.files = this._list.map((f) => (f.id === id ? { ...f, ...patch } : f));
    if (patch.status === 'done' && was.status !== 'done') {
      announce(word(this, 'fileAdded', { name: was.name }));
      this.update();
      bounce(this.$(`[data-key="f-${id}"] .th`));
    }
    if (patch.status === 'failed' && was.status !== 'failed') announce(`${was.name}: ${patch.error || word(this, 'failed')}`);
  }

  onRetry(e, el) { this.emit('vg-file-retry', { name: this.name, id: el.dataset.id }); }

  async onRemove(e, el) {
    const id = el.dataset.id;
    const f = this._list.find((x) => x.id === id);
    if (!f || !this.emit('vg-file-remove', { name: this.name, id }, { cancelable: true })) return;
    this.$('.tray .btn').focus();
    announce(word(this, 'removedAll', { names: f.name }));
    await leave([el.closest('.row1')], this);
    glide(this.shadowRoot, '.row1', () => { this.files = this._list.filter((x) => x.id !== id); this.update(); }, this);
  }
}

define('vg-file-field', VgFileField);
