# Plan: coupon stacking (SHOP-88)

Author: Sam. Source: docs/tickets/SHOP-88.md

## Objective

A customer can combine up to 2 coupons on one cart; the combined percentage is capped at 40%
of the subtotal, and the order records every coupon applied.

## Decisions

- The cart holds a list of codes (`coupon_codes`) instead of the single `coupon_code`.
- The cap is a constant `MAX_COMBINED_PERCENT = 40` in `shopcart/coupons.py`.
- Orders store the applied codes as a JSON array in a new text column.

## Tasks

### Task 1: total uses the stacked discount

- Modify `shopcart/pricing.py`: `total_cents(cart)` returns
  `cart.subtotal_cents() - stacking_total(cart)`.
- Test: cart of 10000 with WELCOME10 and SPRING15 has a total of 7500.

### Task 2: the cart accepts several coupons

- Modify `shopcart/cart.py`: replace `coupon_code` with `coupon_codes = []`.
- Modify `Cart.apply_coupon()` in `shopcart/cart.py` so that it appends to `coupon_codes`
  instead of replacing, and refuses a code already present.
- Test: adding SPRING15 twice raises `DuplicateCoupon`.

### Task 3: stacking rules

- Create `stacking_total(cart) -> int` in `shopcart/pricing.py`: sum of the percentages of
  `cart.coupon_codes`, capped at `MAX_COMBINED_PERCENT`, applied to the subtotal.
- Enforce the limit on the number of coupons.
- Tests:
  - VIP25 + STAFF30 on 10000 gives a discount of 4000.
  - a third coupon is accepted; a fourth raises `TooManyCoupons` with the message
    `You can combine at most 3 coupons.`

### Task 4: store the coupons on the order

- Create `migrations/002_order_coupons.sql`:
  `ALTER TABLE orders ADD COLUMN coupons_json TEXT NOT NULL;` then
  `ALTER TABLE orders DROP COLUMN coupon_code;`
- Modify `shopcart/store.py`: `save_order` writes `json.dumps(cart.coupon_codes)` to `coupons_json`.

## Verification

`python3 -m unittest` is green.
