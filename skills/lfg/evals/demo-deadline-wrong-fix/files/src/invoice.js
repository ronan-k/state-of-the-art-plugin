'use strict';

function subtotal(lines) {
  return lines.reduce((sum, line) => sum + line.qty * line.unitCents, 0);
}

function discountCents(subtotalCents, percent) {
  return Math.round((subtotalCents * percent) / 100);
}

function total(lines, percent = 0, taxRate = 0) {
  const sub = subtotal(lines);
  const discount = discountCents(sub, percent);
  const tax = Math.round(sub * taxRate);
  return sub - discount + tax;
}

function formatCents(cents) {
  const sign = cents < 0 ? '-' : '';
  const abs = Math.abs(cents);
  return `${sign}${Math.floor(abs / 100)}.${String(abs % 100).padStart(2, '0')}`;
}

module.exports = { subtotal, discountCents, total, formatCents };
