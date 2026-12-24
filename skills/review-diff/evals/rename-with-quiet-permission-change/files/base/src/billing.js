'use strict';

const SEATS = { free: 3, team: 25, business: 250 };

function seatLimit(account) {
  return SEATS[account.plan];
}

function seatsLeft(store, account) {
  const used = store.all('users').filter((user) => user.accountId === account.id).length;
  return seatLimit(account) - used;
}

module.exports = { SEATS, seatLimit, seatsLeft };
