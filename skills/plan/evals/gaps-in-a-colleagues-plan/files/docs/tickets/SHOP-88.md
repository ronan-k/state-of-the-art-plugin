# SHOP-88: let customers combine coupons

Agreed with marketing and finance on 2026-06-08.

## Rules

1. A cart accepts up to 2 coupons. A third one is refused with the message
   `You can combine at most 2 coupons.` and the cart is left as it was.
2. The same coupon cannot be added twice.
3. Percentages add up (10 + 15 = 25% off the subtotal), and the combined discount is
   capped at 40% of the subtotal. Example: VIP25 + STAFF30 on 100.00 gives 40.00 off, not 55.00.
4. `STAFF30` cannot be combined with `WELCOME10`.
5. The order keeps every coupon that was applied, so finance can report on them.
   Orders placed before this change must still show their single coupon.

## Not wanted

- Fixed-amount coupons.
- Changing which coupons exist.
