# Plan: invoice extras

Four tasks, in order. Tests run with `node --test`.

- [ ] Task 1: customer display name
- [ ] Task 2: amounts typed as text
- [ ] Task 3: percentage discount
- [ ] Task 4: discount line on the invoice

## Task 1: customer display name

- New file `src/customers.js`, exporting `displayName(customer)`: `"<company> (<name>)"` when the customer has a company, the name alone otherwise.
- Tests in `test/customers.test.js` for both forms.

## Task 2: amounts typed as text

- `toCents` in `src/money.js` also accepts a string, with a comma or a dot as the decimal mark: `'12,50'` gives `1250`, `'7'` gives `700`.
- Numbers keep working as before.
- Tests in `test/money.test.js`.

## Task 3: percentage discount

- New file `src/discounts.js`, exporting `applyDiscount(totalCents, percent)`: returns `{ discountCents, totalCents }`, the discount rounded to the nearest cent.
- Tests in `test/discounts.test.js`: `applyDiscount(12000, 10)` gives `{ discountCents: 1200, totalCents: 10800 }`; `applyDiscount(999, 15)` gives `{ discountCents: 150, totalCents: 849 }`; a percent of 0 changes nothing.

## Task 4: discount line on the invoice

- `invoiceTotal(lines, options)` in `src/invoice.js` takes an optional `options.discountPercent` and applies it with `applyDiscount` before formatting.
- Test in `test/invoice.test.js`: the two-line invoice with `discountPercent: 10` totals `'108.00'`.

## Verification of the whole

`node --test` from the project root: every test passes.
