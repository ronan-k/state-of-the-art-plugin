# Late fees: design

Status: approved by finance and by the product owner on 2026-03-02.

## Why

Customers who pay late cost us money and nothing in the product reflects it. Finance wants
a late fee on overdue invoices, visible on the invoice and announced by email.

## Rules

1. A fee applies to an unpaid invoice once it is overdue by more than the grace period.
   The grace period is 5 days. It is the same grace the reminder job already uses, so
   reuse `config.GRACE_DAYS` instead of adding a second setting.
2. The fee is 1.5% of the invoice total for every started 30-day period after the grace
   period ends. Day 6 after the due date starts the first period, day 36 the second.
3. The fee never exceeds 10% of the invoice total.
4. Amounts are whole cents, rounded half up. Example: an invoice of 167.00 gives
   2.505 for one period, which is stored as 2.51.
5. A paid invoice never gets a fee, and a fee already recorded is never lowered.
6. The fee is not compound: it is always computed on the original total.

## Worked examples

| Total | Due | Today | Fee |
|---|---|---|---|
| 200.00 | 2026-03-01 | 2026-03-06 | 0.00 (day 5, still in grace) |
| 200.00 | 2026-03-01 | 2026-03-07 | 3.00 (day 6, first period) |
| 200.00 | 2026-03-01 | 2026-04-06 | 6.00 (day 36, second period) |
| 167.00 | 2026-03-01 | 2026-03-20 | 2.51 |
| 200.00 | 2026-03-01 | 2026-12-01 | 20.00 (capped at 10%) |

## Shape

- The fee is stored on the invoice in a new integer column, `late_fee_cents`, 0 when
  there is none. Existing invoices start at 0.
- A nightly job computes it: `python3 -m ledger.fees --today YYYY-MM-DD`. Running it twice
  for the same day changes nothing the second time.
- The first time an invoice's fee becomes greater than 0, the customer gets one email:
  call `notify.send_reminder(invoice, "late_fee_applied")`. No email when the fee grows later.

## Not in this version

- Waiving or editing a fee by hand.
- A different rate per customer.
- Showing the fee on the PDF invoice (separate ticket).
