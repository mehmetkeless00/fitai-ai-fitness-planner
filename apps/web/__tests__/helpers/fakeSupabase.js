// In-memory stand-in for the Supabase tables in supabase/schema.sql. It enforces what
// the sync code depends on: row-level security, primary keys, unique (user_id, date),
// and errors returned in the result instead of thrown.

const UNIQUE = { plans: [['id']], checkins: [['id'], ['user_id', 'date']] };

const clone = (value) => JSON.parse(JSON.stringify(value));

export function makeDatabase({ withUpdatedAt = false } = {}) {
  const tables = { plans: [], checkins: [] };
  let clock = null;

  const now = () => new Date(clock ?? Date.now()).toISOString();

  // Same rules as the trigger in supabase/migrations.
  const stamp = (next, old) => {
    if (!withUpdatedAt) return next;
    if (!old) return { ...next, updated_at: next.updated_at || now() };
    if (next.updated_at === old.updated_at) return { ...next, updated_at: now() };
    return next.updated_at < old.updated_at ? null : next;
  };

  return { tables, withUpdatedAt, stamp, setNow: (iso) => { clock = iso; } };
}

/** A device's client. `session` is the signed-in user id, or null. */
export function makeClient(db, session) {
  const client = {
    session,
    offline: false,
    failWrites: false,
    beforeRequest: null,
    auth: {
      getSession: async () => ({ data: { session: client.session ? { user: { id: client.session } } : null } }),
    },
    from: (table) => new Query(db, client, table),
  };
  return client;
}

class Query {
  constructor(db, client, table) {
    Object.assign(this, { db, client, table, action: 'select', filters: [], columns: null });
  }
  select(columns) { this.columns = columns; return this; }
  update(values) { this.action = 'update'; this.values = values; return this; }
  delete() { this.action = 'delete'; return this; }
  upsert(rows, options = {}) {
    this.action = 'upsert';
    this.rows = [rows].flat();
    this.options = options;
    return this;
  }
  eq(column, value) { this.filters.push((r) => r[column] === value); return this; }
  match(values) { Object.entries(values).forEach(([k, v]) => this.eq(k, v)); return this; }
  is(path, value) {
    const [column, key] = path.split('->>');
    this.filters.push((r) => (r[column]?.[key] ?? null) === value);
    return this;
  }
  order() { return this; }

  // Awaiting the query runs it, as in supabase-js.
  then(resolve, reject) { return this.run().then(resolve, reject); }

  async run() {
    if (this.client.beforeRequest) await this.client.beforeRequest(this);
    if (this.client.offline) return { data: null, error: { message: 'Failed to fetch' } };
    if (this.client.failWrites && this.action !== 'select') {
      return { data: null, error: { message: 'Service unavailable' } };
    }
    const sent = this.action === 'select' ? (this.columns || '') : JSON.stringify(this.rows || this.values || '');
    if (!this.db.withUpdatedAt && sent.includes('updated_at')) {
      const code = this.action === 'select' ? '42703' : 'PGRST204';
      return { data: null, error: { code, message: 'column updated_at does not exist' } };
    }
    // A statement either applies completely or not at all.
    const before = clone(this.db.tables[this.table]);
    try {
      const rows = this[`${this.action}Rows`]();
      return { data: this.columns ? clone(rows) : null, error: null };
    } catch (error) {
      this.db.tables[this.table] = before;
      return { data: null, error: { code: error.code, message: error.message } };
    }
  }

  get all() { return this.db.tables[this.table]; }
  owns(row) { return Boolean(this.client.session) && row.user_id === this.client.session; }
  visible() { return this.all.filter((r) => this.owns(r) && this.filters.every((f) => f(r))); }
  selectRows() { return this.visible(); }

  write(old, values) {
    const next = this.db.stamp({ ...old, ...clone(values) }, old);
    if (!next) return [];
    if (!this.owns(next)) throw rlsError();
    this.all[this.all.indexOf(old)] = next;
    this.assertUnique(next);
    return [next];
  }
  updateRows() { return this.visible().flatMap((row) => this.write(row, this.values)); }
  deleteRows() {
    const gone = this.visible();
    this.db.tables[this.table] = this.all.filter((r) => !gone.includes(r));
    return gone;
  }
  upsertRows() {
    const target = (this.options.onConflict || 'id').split(',');
    return this.rows.flatMap((row) => {
      if (!this.owns(row)) throw rlsError();
      const old = this.all.find((r) => target.every((c) => r[c] === row[c]));
      if (old && this.options.ignoreDuplicates) return [];
      if (old && !this.owns(old)) throw rlsError();
      if (old) return this.write(old, row);
      const added = this.db.stamp(clone(row), null);
      this.all.push(added);
      this.assertUnique(added);
      return [added];
    });
  }
  assertUnique(row) {
    for (const columns of UNIQUE[this.table]) {
      if (this.all.some((r) => r !== row && columns.every((c) => r[c] === row[c]))) {
        throw Object.assign(new Error(`duplicate key (${columns})`), { code: '23505' });
      }
    }
  }
}

function rlsError() {
  return Object.assign(new Error('new row violates row-level security policy'), { code: '42501' });
}
