// Number formatting and the rolling-digit plan for <vg-number>. DOM-free and tested.

/** Intl.NumberFormat options from the component's props.
 *  format: 'decimal' | 'currency' | 'percent' | 'compact' (compact = decimal in compact notation). */
export function numberFormatOptions({ format = 'decimal', currency = 'EUR', compact = false, digits = null, minDigits = null } = {}) {
  const o = {};
  if (format === 'currency') { o.style = 'currency'; o.currency = currency || 'EUR'; }
  else if (format === 'percent') o.style = 'percent';
  if (compact || format === 'compact') o.notation = 'compact';
  if (digits != null && digits !== '' && Number.isFinite(Number(digits))) o.maximumFractionDigits = Number(digits);
  if (minDigits != null && minDigits !== '' && Number.isFinite(Number(minDigits))) o.minimumFractionDigits = Number(minDigits);
  if (o.minimumFractionDigits != null && o.maximumFractionDigits != null && o.minimumFractionDigits > o.maximumFractionDigits) {
    o.maximumFractionDigits = o.minimumFractionDigits;
  }
  return o;
}

const cache = new Map();

/** formatNumber(84, { format: 'currency', currency: 'EUR', locale: 'fr-FR' }) -> "84,00 €".
 *  Percent takes a ratio: 0.42 -> "42 %". A value that is not a number gives an em dash. */
export function formatNumber(value, opts = {}) {
  const n = Number(value);
  if (value === null || value === '' || !Number.isFinite(n)) return '—';
  const key = JSON.stringify([opts.locale || '', opts.format, opts.currency, opts.compact, opts.digits, opts.minDigits]);
  let f = cache.get(key);
  if (!f) {
    try { f = new Intl.NumberFormat(opts.locale || undefined, numberFormatOptions(opts)); }
    catch { f = new Intl.NumberFormat(opts.locale || undefined); }
    cache.set(key, f);
  }
  return f.format(n);
}

/** 1 when the number went up, -1 down, 0 unchanged or unknown. */
export function direction(prev, next) {
  const a = Number(prev);
  const b = Number(next);
  if (!Number.isFinite(a) || !Number.isFinite(b) || a === b) return 0;
  return b > a ? 1 : -1;
}

const isDigit = (ch) => /^\p{Nd}$/u.test(ch);

/** Which characters roll when the text goes from `prev` to `next`.
 *  Characters are aligned from the right, so units stay under units when a digit is added
 *  (99 -> 100) or the currency sign sits at either end. Only digits that changed roll;
 *  separators and signs are swapped in place.
 *  -> [{ ch, key, digit, from, roll }] in display order; `roll` is 1 (new digit enters from
 *  below, number went up), -1 (from above) or 0 (static); `from` is the digit it replaces, or
 *  '' when the column is new. `order` counts rolling columns from the right, for stagger. */
export function rollPlan(prev, next, dir = 0) {
  const a = Array.from(String(prev ?? ''));
  const b = Array.from(String(next ?? ''));
  const plan = [];
  let order = 0;
  for (let r = 0; r < b.length; r++) {
    const ch = b[b.length - 1 - r];
    const old = r < a.length ? a[a.length - 1 - r] : null;
    const digit = isDigit(ch);
    const rolls = digit && dir !== 0 && a.length > 0 && old !== ch;
    plan.unshift({
      ch,
      key: `r${r}`,
      digit,
      from: rolls ? (old != null && isDigit(old) ? old : '') : null,
      roll: rolls ? dir : 0,
      order: rolls ? order++ : -1,
    });
  }
  return plan;
}
