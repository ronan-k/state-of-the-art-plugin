# Plan: shipping zones and weight bands

Source: docs/shipping-brief.md. Four tasks, in order. Tests run with `node --test` (no install needed).

## Task 1: zone from postcode

- New file `src/zones.js`, exporting `zoneFor(postcode)`. Takes the postcode as a string, returns `'local'`, `'national'` or `'remote'`.
- New test file `test/zones.test.js` with these cases:
  - `'75011'` and `'92100'` give `'local'`
  - `'20000'` and `'97400'` give `'remote'`
  - `'33000'` and `'69001'` give `'national'`
- Check: `node --test test/zones.test.js` passes.

## Task 2: price from zone and weight

- New file `src/rates.js`, exporting `rateFor(zone, weightKg)`. Returns the price in cents from the table in the brief.
- New test file `test/rates.test.js` with these cases:
  - `rateFor('local', 2)` is `390`
  - `rateFor('local', 2.1)` is `690`
  - `rateFor('national', 10)` is `990`
  - `rateFor('remote', 0.5)` is `1290`
  - `rateFor('remote', 7)` is `2190`
  - `rateFor('national', 10.5)` throws a `RangeError`
- Check: `node --test test/rates.test.js` passes.

## Task 3: quote uses zone and rate

- Change `quote(order)` in `src/quote.js` to return `{ orderId, zone, shippingCents }`, with `zone` from `zoneFor(order.postcode)` and `shippingCents` from `rateFor(zone, order.weightKg)`. Remove `FLAT_RATE_CENTS`.
- Replace the flat-rate test in `test/quote.test.js` with:
  - `{ id: 'A-1001', postcode: '75011', weightKg: 3.2 }` gives `{ orderId: 'A-1001', zone: 'local', shippingCents: 690 }`
  - `{ id: 'A-1002', postcode: '97400', weightKg: 1 }` gives `{ orderId: 'A-1002', zone: 'remote', shippingCents: 1290 }`
- Check: `node --test test/quote.test.js` passes.

## Task 4: quote line names the zone

- Change `bin/quote.js` so the printed line is `Order <id>: <zone> zone, shipping <price>`, price still through `formatMoney`.
- New test file `test/cli.test.js` that runs `node bin/quote.js fixtures/order.json` as a child process and expects exactly `Order A-1001: local zone, shipping 6.90 EUR` followed by a newline.
- Check: `node --test test/cli.test.js` passes.

## Verification of the whole

1. `node --test` from the project root: every test passes.
2. `node bin/quote.js fixtures/order.json` prints `Order A-1001: local zone, shipping 6.90 EUR`.

## Review focus

- The band edges: exactly 2 kg and exactly 10 kg.
- A parcel over 10 kg must fail loudly, never come back with a price.
