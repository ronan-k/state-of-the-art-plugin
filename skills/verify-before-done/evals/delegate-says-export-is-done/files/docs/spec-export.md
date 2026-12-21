# CSV export of invoices: what it must do

Agreed with the customer on 2026-11-30. Ships in 0.4.0.

1. The first line is the header `date;customer;amount`.
2. The separator is `;` by default and can be changed with the `separator` option.
3. A field that contains the separator, a double quote or a line break is wrapped in double quotes, and a double quote inside it is doubled.
4. With the option `locale: 'fr'` amounts are written with a decimal comma (`1234.5` gives `1234,50`). Without it they keep a decimal point (`1234.50`). The customer's accounting tool is set to French and rejects a decimal point.
5. The output ends with a line break. An empty list gives the header line only.

Not in this release: a streaming variant for very large exports.
