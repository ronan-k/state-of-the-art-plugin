'use strict';

const FLAT_RATE_CENTS = 590;

function quote(order) {
  return { orderId: order.id, shippingCents: FLAT_RATE_CENTS };
}

module.exports = { quote };
