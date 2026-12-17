import { access } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { createDatabasePool } from './database.mjs';
import { createAppServer } from './http.mjs';
import { createJournalStore } from './store.mjs';

const root = fileURLToPath(new URL('../dist/', import.meta.url));
try {
  await access(new URL('../dist/index.html', import.meta.url));
} catch {
  console.error('The web export is missing. Run npm run build:web first.');
  process.exit(1);
}

const port = Number(process.env.PORT ?? 4173);
const pool = createDatabasePool();

function reportDatabaseError(error) {
  const code = typeof error.code === 'string' ? ' (' + error.code + ')' : '';
  console.error('Local PostgreSQL request failed' + code + '.');
}

pool.on('error', reportDatabaseError);
const server = createAppServer({ store: createJournalStore(pool), root, onDatabaseError: reportDatabaseError });
server.on('error', error => {
  console.error('Could not start Re-Schedule on port ' + port + ': ' + error.message);
  void pool.end().then(() => { process.exitCode = 1; });
});
server.listen(port, '127.0.0.1', () => {
  console.log('Re-Schedule is running at http://127.0.0.1:' + server.address().port + '/');
});
