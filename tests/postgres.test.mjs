import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import test from 'node:test';
import { createDatabasePool } from '../server/database.mjs';
import { createJournalStore } from '../server/store.mjs';

test('PostgreSQL retains the first concurrent write across pool restarts', async () => {
  // A fresh private schema keeps the local app's journal untouched.
  const schema = 're_schedule_test_' + randomUUID().replaceAll('-', '');
  const admin = createDatabasePool({ max: 1 });
  let pool;
  let created = false;
  try {
    await admin.query('CREATE SCHEMA ' + schema);
    created = true;
    const connect = () => createDatabasePool({ options: '-c search_path=' + schema });
    pool = connect();
    const store = createJournalStore(pool);
    const initial = await store.get();
    assert.equal(initial.revision, 0);

    const writes = await Promise.all(['Low', 'High'].map(energy => store.put({
      revision: 0,
      journal: { ...initial.journal, energy: { '2026-12-10': energy } },
    })));
    assert.equal(writes.filter(write => write.saved).length, 1);
    assert.deepEqual(writes[0].snapshot, writes[1].snapshot);
    assert.equal(writes[0].snapshot.revision, 1);

    await pool.end();
    pool = connect();
    assert.deepEqual(await createJournalStore(pool).get(), writes[0].snapshot);
  } finally {
    try {
      await pool?.end();
      if (created) await admin.query('DROP SCHEMA ' + schema + ' CASCADE');
    } finally {
      await admin.end();
    }
  }
});
