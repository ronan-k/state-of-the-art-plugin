CREATE TABLE orders (
    id             INTEGER PRIMARY KEY,
    subtotal_cents INTEGER NOT NULL,
    coupon_code    TEXT,
    total_cents    INTEGER NOT NULL
);
