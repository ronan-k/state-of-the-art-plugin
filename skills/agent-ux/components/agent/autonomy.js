// <vg-autonomy> — how much the agent may do, set per kind of task rather than by one global
// switch. Each row is a radio group on a four-stop rail; costly tasks stop before "act alone"
// and say why. With the `compact` attribute it becomes a read-only line to show where the agent works.
import { VgElement, define, html, css, announce, nextId } from '../core/element.js';
import { icon } from '../core/icons.js';
import { liveSheet, tierOf, tierLabel, levelDetail, LEVELS, levelIndex, maxLevelOf, isLocked, effectiveLevel, stepLevel } from './_live-util.js';

const lockReason = (t) => t.lockReason || (t.tier === 'costly' ? 'Costly actions always need your approval.' : 'This limit is set by your workspace.');

export class VgAutonomy extends VgElement {
  static props = {
    /** [{ id, label, tier, level, maxLevel?, lockReason? }] — level: watch | propose | approve | alone */
    tasks: Array,
    /** Read-only one-line form */
    compact: { type: Boolean, reflect: true },
    /** In compact form, show only this task */
    taskId: String,
    /** Heading of the table */
    heading: { type: String, default: 'What the agent may do' },
  };

  static styles = [liveSheet(css), css`
    .cols, .trow { display: grid; grid-template-columns: minmax(0, 1fr) 368px; column-gap: var(--vg-s-6); align-items: center; padding: 0 var(--vg-s-6); }
    .cols { padding-top: var(--vg-s-5); padding-bottom: var(--vg-s-3); align-items: end; }
    .cols .names { display: grid; grid-template-columns: repeat(4, 1fr); }
    .cols .names span { text-align: center; font-size: var(--vg-text-2xs); font-weight: 600; color: var(--vg-fg-2); line-height: var(--vg-leading-tight); padding: 0 var(--vg-s-2); }
    .trow { border-top: var(--vg-border); padding-top: var(--vg-s-4); padding-bottom: var(--vg-s-4); }
    .task { min-width: 0; }
    .task .name { display: flex; flex-wrap: wrap; align-items: center; gap: var(--vg-s-2) var(--vg-s-4); font-weight: 550; line-height: var(--vg-leading-tight); }
    .task .name span:first-child { overflow-wrap: anywhere; }
    .task .now { margin-top: var(--vg-s-2); font-size: var(--vg-text-xs); color: var(--vg-fg-2); }
    .task .lock { display: flex; gap: var(--vg-s-3); margin-top: var(--vg-s-2); font-size: var(--vg-text-xs); color: var(--vg-fg-2); }
    .task .lock svg { margin-top: 2px; color: var(--vg-costly); }

    .rail { display: grid; grid-template-columns: repeat(4, 1fr); }
    .opt { position: relative; display: flex; flex-direction: column; align-items: center; gap: var(--vg-s-2); min-height: 40px; justify-content: center; padding: var(--vg-s-2) 0; border: 0; background: none; cursor: pointer; border-radius: var(--vg-radius); }
    .opt::before { content: ""; position: absolute; top: 50%; left: 50%; width: 100%; height: 2px; margin-top: -1px; background: var(--vg-line-strong); }
    .opt:last-child::before { display: none; }
    .opt[data-on]::before { background: var(--vg-ink); }
    .opt[data-gap="locked"]::before { background: repeating-linear-gradient(90deg, var(--vg-line-strong) 0 3px, transparent 3px 7px); }
    .dot { position: relative; display: grid; place-items: center; width: 18px; height: 18px; border-radius: 50%; border: 2px solid var(--vg-line-strong); background: var(--vg-surface); color: var(--vg-fg-3); transition: transform var(--vg-dur-1) var(--vg-ease-out); }
    .opt[data-on] .dot { border-color: var(--vg-ink); background: var(--vg-ink); }
    .opt[aria-checked="true"] .dot { border-color: var(--vg-ink); background: var(--vg-surface); }
    .opt[aria-checked="true"] .dot::after { content: ""; width: 8px; height: 8px; border-radius: 50%; background: var(--vg-ink); }
    .opt:hover:not([aria-disabled="true"]) .dot { transform: scale(1.15); }
    .opt[aria-disabled="true"] { cursor: not-allowed; }
    .opt[aria-disabled="true"] .dot { border-color: transparent; background: none; }
    .txt { display: none; font-size: var(--vg-text-2xs); color: var(--vg-fg-2); }
    .opt[aria-checked="true"] .txt { color: var(--vg-ink); font-weight: 600; }
    .opt:hover:not([aria-disabled="true"]) { background: var(--vg-surface-2); }

    @container (max-width: 620px) {
      .cols { display: none; }
      .trow { grid-template-columns: 1fr; row-gap: var(--vg-s-3); }
      .trow:first-of-type { border-top: 0; }
      .txt { display: block; }
      .opt::before { top: 15px; margin-top: 0; }
      .opt { justify-content: flex-start; min-height: 48px; }
      .hd { border-bottom: var(--vg-border); }
    }
    .hd { padding: var(--vg-s-5) var(--vg-s-6) 0; }
    .hd .note { margin-top: var(--vg-s-1); padding-bottom: var(--vg-s-4); }

    /* compact, read-only */
    .lines { display: flex; flex-wrap: wrap; gap: var(--vg-s-2) var(--vg-s-6); }
    .line { display: inline-flex; align-items: center; gap: var(--vg-s-3); font-size: var(--vg-text-xs); color: var(--vg-fg-2); }
    .line b { font-weight: 600; color: var(--vg-fg); }
    .bars { display: inline-flex; gap: 2px; }
    .bars i { width: 5px; height: 10px; border-radius: 1px; background: var(--vg-line-strong); }
    .bars i[data-on] { background: var(--vg-ink); }
  `];

  connected() { this._uid = this._uid || nextId('vg-autonomy'); }

  render() {
    const tasks = Array.isArray(this.tasks) ? this.tasks : [];
    if (this.compact) return this.line(this.taskId ? tasks.filter((t) => t.id === this.taskId) : tasks);
    if (!tasks.length) return html`
      <div class="card">
        <div class="hd"><h3 class="caps">${this.heading}</h3></div>
        <div class="body"><p class="empty">No kinds of task are set up for this agent yet.</p></div>
      </div>`;
    return html`
      <div class="card">
        <div class="hd">
          <h3 class="caps">${this.heading}</h3>
          <p class="note">Set for each kind of task. More to the right means the agent does more without you.</p>
        </div>
        <div class="cols" aria-hidden="true">
          <span class="caps">Kind of task</span>
          <div class="names">${LEVELS.map((l) => html`<span>${l.label}</span>`)}</div>
        </div>
        ${tasks.map((t) => this.row(t))}
      </div>
    `;
  }

  row(t) {
    const tier = tierOf(t);
    const level = effectiveLevel(t);
    const li = levelIndex(level);
    const max = maxLevelOf(t);
    const locked = levelIndex(max) < LEVELS.length - 1;
    const id = `${this._uid}-${t.id}`;
    return html`
      <div class="trow" data-key="${t.id}">
        <div class="task">
          <p class="name"><span id="${id}">${t.label}</span><span class="tier" data-tier="${tier}">${tierLabel(tier)}</span></p>
          <p class="now">${levelDetail(level, tier)}</p>
          ${locked ? html`<p class="lock" id="${id}-lock">${icon('lock', 12)}<span>Stops at “${LEVELS[levelIndex(max)].label}”. ${lockReason(t)}</span></p>` : ''}
        </div>
        <div class="rail" role="radiogroup" aria-labelledby="${id}" ${locked ? html`aria-describedby="${id}-lock"` : ''} data-task="${t.id}" data-keydown="onLevelKey">
          ${LEVELS.map((l, i) => {
            const off = isLocked(t, l.id);
            const nextOff = LEVELS[i + 1] && isLocked(t, LEVELS[i + 1].id);
            return html`
              <button class="opt" type="button" role="radio" aria-checked="${l.id === level ? 'true' : 'false'}" ${off ? html`aria-disabled="true"` : ''}
                  tabindex="${l.id === level ? '0' : '-1'}" data-level="${l.id}" data-click="onLevel" title="${l.label}: ${levelDetail(l.id, tier)}"
                  ${i < li ? html`data-on` : ''} data-gap="${nextOff ? 'locked' : ''}" aria-label="${l.label}${off ? ', not available' : ''}">
                <span class="dot" aria-hidden="true">${off ? icon('lock', 14) : ''}</span>
                <span class="txt" aria-hidden="true">${l.short}</span>
              </button>`;
          })}
        </div>
      </div>`;
  }

  line(tasks) {
    if (!tasks.length) return html`<p class="line">Autonomy is not set for this task.</p>`;
    return html`
      <p class="lines">
        ${tasks.map((t) => {
          const li = levelIndex(effectiveLevel(t));
          return html`<span class="line">
            <span class="bars" aria-hidden="true">${LEVELS.map((_, i) => html`<i ${i <= li ? html`data-on` : ''}></i>`)}</span>
            <span>${t.label}: <b>${LEVELS[li].label.toLowerCase()}</b></span>
          </span>`;
        })}
      </p>`;
  }

  updated() {
    if (!this._focusNext) return;
    const el = this.$(this._focusNext);
    this._focusNext = null;
    el?.focus();
  }

  setLevel(taskId, level) {
    const task = (this.tasks || []).find((t) => t.id === taskId);
    if (!task) return;
    if (isLocked(task, level)) {
      announce(`${LEVELS[levelIndex(level)].label} is not available for ${task.label}. ${lockReason(task)}`);
      return;
    }
    if (effectiveLevel(task) === level) return;
    if (!this.emit('vg-autonomy-change', { taskId, level, previous: effectiveLevel(task) }, { cancelable: true })) return;
    this.tasks = this.tasks.map((t) => (t.id === taskId ? { ...t, level } : t));
    this._focusNext = `.rail[data-task="${CSS.escape(taskId)}"] [data-level="${level}"]`;
    announce(`${task.label}: ${LEVELS[levelIndex(level)].label.toLowerCase()}`);
  }

  onLevel(_e, el) {
    this.setLevel(el.closest('.rail').dataset.task, el.dataset.level);
  }

  onLevelKey(e, rail) {
    const task = (this.tasks || []).find((t) => t.id === rail.dataset.task);
    if (!task) return;
    const cur = effectiveLevel(task);
    const allowed = LEVELS.filter((l) => !isLocked(task, l.id));
    const to = {
      ArrowRight: () => stepLevel(task, cur, 1), ArrowDown: () => stepLevel(task, cur, 1),
      ArrowLeft: () => stepLevel(task, cur, -1), ArrowUp: () => stepLevel(task, cur, -1),
      Home: () => allowed[0].id, End: () => allowed[allowed.length - 1].id,
    }[e.key];
    if (!to) return;
    e.preventDefault();
    this.setLevel(task.id, to());
  }
}

define('vg-autonomy', VgAutonomy);
