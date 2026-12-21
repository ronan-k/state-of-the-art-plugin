# SHOP-212: coupon codes at checkout

Marketing wants percent-off coupon codes for the spring campaign.

## Requirements

1. An order can carry one coupon code. A coupon takes a percentage off the
   goods subtotal. The discount is rounded down to a whole cent. Shipping is
   still worked out on the subtotal before the discount.
2. A coupon stays valid up to and including its expiry date. From the day
   after, checkout refuses it with a checkout error.
3. An unknown code is refused with a checkout error.
4. A customer can redeem a given coupon code once. A second order by the same
   customer with the same code is refused with a checkout error.
5. The checkout result exposes subtotal, discount, shipping and total, so the
   receipt can show the discount.

## Notes

- Coupons are defined in code for now; an admin screen comes later (SHOP-240).
- No coupon may take more than 50 percent off.
