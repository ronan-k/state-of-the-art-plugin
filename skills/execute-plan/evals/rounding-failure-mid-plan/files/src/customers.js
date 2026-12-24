'use strict';

function displayName(customer) {
  if (customer.company) {
    return `${customer.company} (${customer.name})`;
  }
  return customer.name;
}

module.exports = { displayName };
