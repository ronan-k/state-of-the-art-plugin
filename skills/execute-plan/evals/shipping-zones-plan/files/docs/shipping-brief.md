# Shipping brief: zones and weight bands

Agreed with operations on 26 October. Replaces the single flat rate of 5.90 EUR.

## Zones

The zone comes from the first two digits of the delivery postcode.

| Zone | Postcodes starting with |
|---|---|
| local | 75, 92, 93, 94 |
| remote | 20, 97 |
| national | everything else |

Postcodes are always five digits by the time they reach the quote. Checking them is the checkout form's job and is out of scope here.

## Weight bands and prices

Prices are in cents. A parcel of exactly 2 kg is in the first band, a parcel of exactly 10 kg is in the second.

| Zone | up to 2 kg | over 2 kg, up to 10 kg |
|---|---|---|
| local | 390 | 690 |
| national | 590 | 990 |
| remote | 1290 | 2190 |

We do not ship parcels over 10 kg. Asking for a price for one is an error, not a price of zero.

## What the customer sees

The quote line names the zone before the price, for example: `Order A-1001: local zone, shipping 6.90 EUR`.
