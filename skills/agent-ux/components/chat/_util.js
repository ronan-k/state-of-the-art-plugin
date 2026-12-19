// Helpers the chat library needs that core/element.js does not provide.

/** Copy text to the clipboard. Resolves true on success. Falls back where the async API is missing or blocked. */
export async function copyText(text) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch { /* fall through to the selection method */ }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
    document.body.append(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  } catch {
    return false;
  }
}

/** The element that has focus, looking through shadow roots. */
export function deepActive(root = document) {
  let a = root.activeElement;
  while (a && a.shadowRoot && a.shadowRoot.activeElement) a = a.shadowRoot.activeElement;
  return a;
}

/** Is `node` inside `host`, crossing shadow boundaries on the way up? */
export function composedContains(host, node) {
  for (let n = node; n; n = n.parentNode || n.host) if (n === host) return true;
  return false;
}

/** Number from a prop that may be ms, a numeric string or an ISO date. */
export function toTime(v) {
  if (v == null || v === '') return null;
  const n = Number(v);
  if (!isNaN(n)) return n;
  const t = new Date(v).getTime();
  return isNaN(t) ? null : t;
}
