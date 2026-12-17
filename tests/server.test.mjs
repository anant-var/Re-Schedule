import assert from 'node:assert/strict';
import { once } from 'node:events';
import test from 'node:test';
import { createAppServer } from '../server/http.mjs';

test('journal API validates writes, guards revisions and reports outages', async () => {
  const empty = { habits: [], entries: {}, energy: {}, pauses: [] };
  let record = { revision: 0, journal: empty };
  let online = true;
  const store = {
    async get() {
      if (!online) throw new Error('offline');
      return record;
    },
    async put({ revision, journal }) {
      if (!online) throw new Error('offline');
      if (revision !== record.revision) return { saved: false, snapshot: record };
      record = { revision: revision + 1, journal };
      return { saved: true, snapshot: record };
    },
  };
  const server = createAppServer({ store, root: 'dist' }).listen(0, '127.0.0.1');
  try {
    await once(server, 'listening');
    const url = 'http://127.0.0.1:' + server.address().port + '/api/journal';
    const initial = await fetch(url);
    assert.equal(initial.status, 200);
    assert.equal(initial.headers.get('Cache-Control'), 'no-store');
    assert.deepEqual(await initial.json(), record);

    const journal = {
      ...empty,
      habits: [{
        id: 'reading', name: 'Read', created: '2026-12-10', starts: '2026-12-10', window: 'Evening', time: '18:30',
        versions: { Full: 'Thirty minutes', Mini: 'Ten minutes', Micro: 'One page' },
      }],
      entries: { '2026-12-10/reading': { tier: 'Micro', result: 'done', window: 'Morning', time: '08:15' } },
    };
    const put = (snapshot, headers) => fetch(url, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...headers },
      body: JSON.stringify(snapshot),
    });

    assert.equal((await put({ revision: 0, journal }, { Origin: 'https://other.test' })).status, 403);
    assert.equal((await put({ revision: 0, journal: { ...empty, energy: { sunday: 'Low' } } })).status, 400);
    assert.equal((await put({ revision: 0, journal: { ...journal, habits: [{ ...journal.habits[0], starts: '2026-12-09' }] } })).status, 400);
    assert.equal((await put({ revision: 0, journal: { ...journal, habits: [{ ...journal.habits[0], time: '24:01' }] } })).status, 400);
    const saved = await put({ revision: 0, journal });
    assert.equal(saved.status, 200);
    assert.deepEqual(await saved.json(), { revision: 1, journal });

    const stale = await put({ revision: 0, journal: empty });
    assert.equal(stale.status, 409);
    assert.deepEqual(await stale.json(), { revision: 1, journal });

    online = false;
    assert.equal((await fetch(url)).status, 503);
  } finally {
    await new Promise(resolve => server.close(resolve));
  }
});
