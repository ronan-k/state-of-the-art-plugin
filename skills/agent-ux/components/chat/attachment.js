// <vg-attachment> — a file as a chip: kind, name, size, and its upload state.
import { VgElement, define, html, css } from '../core/element.js';
import { cicon } from './_icons.js';
import { formatBytes, fileKind, fileExt } from './prompt-logic.js';

const KIND_ICON = { image: 'image', pdf: 'file', sheet: 'sheet', text: 'text', file: 'file' };
const safeThumb = (url) => (/^(blob:|https?:\/\/|data:image\/(png|jpeg|gif|webp|avif);)/i.test(String(url || '')) ? url : '');

export class VgAttachment extends VgElement {
  static props = {
    /** File name */
    name: String,
    /** Size in bytes */
    size: Number,
    /** MIME type, used for the kind icon */
    type: String,
    /** Thumbnail for images: a blob:, https: or data:image URL */
    url: String,
    /** ready | uploading | error */
    status: { type: String, default: 'ready', reflect: true },
    /** Upload progress from 0 to 1 */
    progress: Number,
    /** What went wrong, shown when status is "error" */
    error: String,
    /** Show a remove button */
    removable: Boolean,
  };

  static styles = css`
    :host { display: inline-block; max-width: 100%; min-width: 0; vertical-align: top; }
    .chip {
      position: relative; display: grid; grid-template-columns: auto minmax(0, 1fr) auto; align-items: center; gap: var(--vg-s-4);
      width: 232px; max-width: 100%; min-height: 44px; padding: var(--vg-s-3) var(--vg-s-3) var(--vg-s-3) var(--vg-s-3);
      background: var(--vg-frame-image, none), var(--vg-frame-bg, var(--vg-surface)); border: var(--vg-frame-border, var(--vg-border)); border-radius: var(--vg-frame-radius, var(--vg-radius)); box-shadow: var(--vg-frame-shadow, none); overflow: hidden;
    }
    :host([status="error"]) .chip { border-color: var(--vg-fail); }
    .thumb {
      width: 32px; height: 32px; border-radius: var(--vg-radius-sm); background: var(--vg-surface-2);
      display: grid; place-items: center; color: var(--vg-fg-2); overflow: hidden;
    }
    .thumb img { width: 100%; height: 100%; object-fit: cover; display: block; }
    .name, .meta { display: block; }
    .name { font-size: var(--vg-text-sm); font-weight: 550; line-height: var(--vg-leading-tight); }
    .meta { font-size: var(--vg-text-2xs); color: var(--vg-fg-3); line-height: var(--vg-leading-tight); margin-top: var(--vg-s-1); }
    :host([status="error"]) .meta { color: var(--vg-fail); }
    .bar { position: absolute; left: 0; right: 0; bottom: 0; height: 2px; background: var(--vg-line); }
    .bar i { display: block; height: 100%; background: var(--vg-ink); transform-origin: left; transition: transform var(--vg-dur-2) var(--vg-ease-out); }
  `;

  render() {
    const kind = fileKind(this.type, this.name);
    const ext = fileExt(this.name, this.type);
    const size = this.size ? formatBytes(this.size) : '';
    const pct = Math.round(Math.min(1, Math.max(0, this.progress || 0)) * 100);
    const thumb = kind === 'image' ? safeThumb(this.url) : '';
    const meta =
      this.status === 'error' ? this.error || 'Upload failed'
      : this.status === 'uploading' ? `Uploading, ${pct}%`
      : [ext, size].filter(Boolean).join(' · ');
    const name = this.name || 'Untitled file';
    return html`
      <div class="chip" role="group" aria-label="${name}, ${meta}">
        <span class="thumb">${thumb ? html`<img src="${thumb}" alt="">` : cicon(this.status === 'error' ? 'alert' : KIND_ICON[kind], 16)}</span>
        <span class="grow">
          <span class="name truncate" title="${name}">${name}</span>
          <span class="meta truncate" title="${meta}">${meta}</span>
        </span>
        ${this.removable
          ? html`<button class="btn btn-ghost btn-sm btn-icon" type="button" data-click="onRemove" aria-label="Remove ${name}">${cicon('x', 14)}</button>`
          : html`<span></span>`}
        ${this.status === 'uploading'
          ? html`<span class="bar" role="progressbar" aria-label="Uploading ${name}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}"><i style="transform:scaleX(${pct / 100})"></i></span>`
          : ''}
      </div>
    `;
  }

  onRemove() {
    // The owner removes the chip; this only asks.
    this.emit('vg-remove', { name: this.name });
  }
}

define('vg-attachment', VgAttachment);
