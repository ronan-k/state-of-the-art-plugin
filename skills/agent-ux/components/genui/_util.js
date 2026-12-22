// One way to print machine data in this library, whatever the browser's locale is.
// The kit's scenario is a French refund desk: amounts read "84,00 €", times read "14:02" (24 h).
// Times go through the core formatter with that locale. Amounts cannot: core `formatMoney` rounds
// to whole units from 10 up, which is right for a budget line and wrong for a ledger, so a table
// or a card that states what will be refunded prints cents with `formatAmount`.
import { formatTime, formatMoney, numberFormat } from '../core/element.js';

export const KIT_LOCALE = 'fr-FR';

/** 84 -> "84,00 €", 63107.76 -> "63 107,76 €". Always two decimals. */
export function formatAmount(amount, currency = 'EUR', locale = KIT_LOCALE) {
  return numberFormat(locale, { style: 'currency', currency, minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Number(amount) || 0);
}

/** "14:02", 24 h. */
export const formatClockTime = (t) => formatTime(t, KIT_LOCALE);

/** Core money format (whole units from 10 up), in the kit's locale: "0,40 €", "84 €". */
export const formatBudget = (amount, currency = 'EUR') => formatMoney(amount, currency, KIT_LOCALE);
