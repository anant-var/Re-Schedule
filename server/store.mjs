const empty = { habits: [], entries: {}, energy: {}, pauses: [] };
const schema = `
  CREATE TABLE IF NOT EXISTS journal (
    id boolean PRIMARY KEY DEFAULT true CHECK (id),
    revision integer NOT NULL DEFAULT 0 CHECK (revision >= 0),
    journal jsonb NOT NULL CHECK (jsonb_typeof(journal) = 'object')
  )
`;

export function createJournalStore(pool) {
  let initialization;

  function initialize() {
    initialization ??= (async () => {
      await pool.query(schema);
      await pool.query('INSERT INTO journal (journal) VALUES ($1) ON CONFLICT DO NOTHING', [empty]);
    })().catch(error => {
      initialization = undefined;
      throw error;
    });
    return initialization;
  }

  async function get() {
    await initialize();
    const { rows } = await pool.query('SELECT revision, journal FROM journal WHERE id');
    return rows[0];
  }

  async function put({ revision, journal }) {
    await initialize();
    const { rows } = await pool.query(`
      UPDATE journal
      SET revision = revision + 1, journal = $2::jsonb
      WHERE id AND revision = $1
      RETURNING revision, journal
    `, [revision, journal]);
    if (rows.length) return { saved: true, snapshot: rows[0] };
    return { saved: false, snapshot: await get() };
  }

  return { get, put };
}
