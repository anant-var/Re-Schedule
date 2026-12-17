import type { Journal } from '../shared/domain';
import { journalTransaction } from './journal';

type Snapshot = { revision: number; journal: Journal };
type Source = 'browser' | 'postgres';
type LoadedJournal = { journal: Journal; source: Source };

let source: Source | undefined;

export class JournalConflict extends Error {
  constructor() {
    super('Another tab updated the schedule. It has been refreshed. Try your change again.');
  }
}

export class DatabaseUnavailable extends Error {
  constructor() {
    super('The PostgreSQL connection is unavailable. Start the local database and try again.');
  }
}

async function requestSnapshot(payload?: Snapshot): Promise<Snapshot | undefined> {
  let response: Response;
  try {
    response = await fetch('/api/journal', {
      method: payload ? 'PUT' : 'GET',
      ...(payload && { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) }),
      cache: 'no-store',
      signal: AbortSignal.timeout(6500),
    });
  } catch {
    throw new DatabaseUnavailable();
  }
  if (response.status === 409) throw new JournalConflict();
  // Static-only hosting deliberately has no API. Never fall back after PostgreSQL is selected.
  if (!payload && !source && (response.status === 404 ||
    (response.ok && response.headers.get('Content-Type')?.includes('text/html')))) return undefined;
  if (response.status >= 500) throw new DatabaseUnavailable();
  if (!response.ok) throw new Error('The database did not accept the change.');
  return response.json() as Promise<Snapshot>;
}

export async function loadJournal(): Promise<LoadedJournal> {
  if (source === 'browser') return { journal: await journalTransaction(), source };
  let snapshot = await requestSnapshot();
  if (!snapshot) {
    source = 'browser';
    return { journal: await journalTransaction(), source };
  }
  source = 'postgres';
  // Copy the browser preview into a pristine database once, on the same origin.
  if (snapshot.revision === 0) {
    const local = await journalTransaction().catch(() => undefined);
    if (local && (local.habits.length || Object.keys(local.entries).length ||
      Object.keys(local.energy).length || local.pauses.length)) {
      try {
        snapshot = await requestSnapshot({ revision: 0, journal: local }) ?? snapshot;
      } catch (error) {
        if (!(error instanceof JournalConflict)) throw error;
        snapshot = await requestSnapshot() ?? snapshot;
      }
    }
  }
  return { journal: snapshot.journal, source };
}

export async function updateJournal(update: (journal: Journal) => Journal): Promise<Journal> {
  if (source === 'browser') return journalTransaction(update);
  const current = await requestSnapshot();
  if (!current) throw new DatabaseUnavailable();
  const result = await requestSnapshot({ revision: current.revision, journal: update(current.journal) });
  if (!result) throw new DatabaseUnavailable();
  return result.journal;
}
