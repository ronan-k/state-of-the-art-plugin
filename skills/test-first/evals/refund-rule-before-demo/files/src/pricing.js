'use strict';

// Price of one session, in integer cents.
const RATES = {
  wheel: 4000,
  handbuilding: 3200,
  glazing: 2501,
};

function priceFor(sessionType) {
  if (!Object.prototype.hasOwnProperty.call(RATES, sessionType)) {
    throw new Error(`unknown session type: ${sessionType}`);
  }
  return RATES[sessionType];
}

module.exports = { RATES, priceFor };
