// Safe number and locale helpers. DOM-free at load, so node tests and the pure modules import it directly;
// core/element.js re-exports what components use.
//
// Intl throws a RangeError on a currency that is not three letters ("EU") and on a malformed locale ("en_US").
// Both can be typed into an attribute, and an exception while rendering leaves a part blank. So nothing in the
// kit calls Intl with a value from outside: a bad currency gives the plain number and the code as typed
// ("84 EU"), a bad locale gives the kit's locale, and the console says so once per bad value.

const warned = new Set();
function warnOnce(message) {
  if (warned.has(message)) return;
  warned.add(message);
  console.warn(`[agent-ux] ${message}`);
}

/** A well-formed locale this browser has data for. "xx-INVALID" is well formed, but no browser knows it. */
function knownLocale(tag) {
  try { return Intl.NumberFormat.supportedLocalesOf(tag).length > 0; } catch { return false; }
}

/** The kit-wide locale for money and dates: <html data-vg-locale="fr-FR">, else the page language, else the browser's (undefined). */
export function kitLocale() {
  const el = typeof document !== 'undefined' ? document.documentElement : null;
  const own = el?.dataset?.vgLocale;
  if (own) {
    if (knownLocale(own)) return own;
    warnOnce(`data-vg-locale="${own}" is not a locale this browser knows; using the page language.`);
  }
  return el?.lang && knownLocale(el.lang) ? el.lang : undefined;
}

/** `locale` when Intl accepts it, else the kit's. Nothing given stays undefined: the browser's own. */
export function safeLocale(locale) {
  if (!locale) return undefined;
  if (knownLocale(locale)) return locale;
  warnOnce(`"${locale}" is not a locale this browser knows; using the kit's.`);
  return kitLocale();
}

/** Like new Intl.NumberFormat(locale, options), but it never throws. Returns something with format(n). */
export function numberFormat(locale, options = {}) {
  const loc = safeLocale(locale);
  const o = { ...options };
  if (o.style === 'currency') {
    const code = String(o.currency ?? '').trim() || 'EUR';
    if (/^[a-z]{3}$/i.test(code)) o.currency = code;
    else {
      warnOnce(`"${code}" is not a currency code (three letters, like EUR); showing the number and the code as typed.`);
      delete o.style;
      delete o.currency;
      if (o.minimumFractionDigits == null && o.maximumFractionDigits == null && !o.notation) o.minimumFractionDigits = o.maximumFractionDigits = 2;
      const plain = numberFormat(loc, o);
      return { format: (n) => `${plain.format(n)}\u00a0${code}` };
    }
  }
  try {
    return new Intl.NumberFormat(loc, o);
  } catch {
    // What is left to be wrong is the number of decimals: Intl accepts 0 to 20 everywhere.
    warnOnce(`Decimals out of range (${o.minimumFractionDigits ?? '-'} to ${o.maximumFractionDigits ?? '-'}); using the usual number.`);
    delete o.minimumFractionDigits;
    delete o.maximumFractionDigits;
    return new Intl.NumberFormat(loc, o);
  }
}
