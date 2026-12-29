# shop-core

Order totals, shipping, stock and packing-slip lines for the web shop.
Money is always an integer number of cents.

Run the tests with `python3 -m unittest`.

## Coupons

An order may carry a `coupon_code`. `order_total` returns a breakdown with
`subtotal`, `discount`, `shipping` and `total`. Coupons live in
`store/coupons.py` until the admin screen exists.
