'use strict';

// In-memory tables. The finder methods are generated per entity below.
const ENTITIES = { Account: 'accounts', User: 'users', Invite: 'invites' };

class Store {
  constructor() {
    this.tables = {};
    for (const table of Object.values(ENTITIES)) this.tables[table] = new Map();
  }

  insert(table, row) {
    this.tables[table].set(row.id, row);
    return row;
  }

  remove(table, id) {
    return this.tables[table].delete(id);
  }

  all(table) {
    return [...this.tables[table].values()];
  }
}

for (const [entity, table] of Object.entries(ENTITIES)) {
  Store.prototype[`find${entity}ById`] = function (id) {
    return this.tables[table].get(id) || null;
  };
}

module.exports = { Store };
