'use strict';

// Refund owed when a customer cancels a booked session.
//   priceCents        what they paid, integer cents
//   hoursBeforeStart  hours between the cancellation and the start of the session
function refundCents(priceCents, hoursBeforeStart) {
  if (hoursBeforeStart > 48) {
    return priceCents;
  }
  if (hoursBeforeStart >= 24) {
    return Math.floor(priceCents / 2);
  }
  return 0;
}

module.exports = { refundCents };
