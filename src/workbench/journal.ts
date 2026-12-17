import { emptyJournal } from '../shared/domain';
import type { Journal } from '../shared/domain';

// Read and change the journal in one transaction so tabs cannot overwrite each other's edits.
export async function journalTransaction(update?: (journal: Journal) => Journal): Promise<Journal> {
  const db = await new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open('re-schedule', 1);
    request.onupgradeneeded = () => request.result.createObjectStore('journal');
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
    request.onblocked = () => reject(new Error('Browser storage update is blocked.'));
  });

  try {
    return await new Promise<Journal>((resolve, reject) => {
      const transaction = db.transaction('journal', update ? 'readwrite' : 'readonly');
      const store = transaction.objectStore('journal');
      const request = store.get('current');
      let journal: Journal;
      let failure: unknown;
      request.onsuccess = () => {
        try {
          journal = request.result ?? emptyJournal();
          if (update) {
            journal = update(journal);
            store.put(journal, 'current');
          }
        } catch (error) {
          failure = error;
          transaction.abort();
        }
      };
      transaction.oncomplete = () => resolve(journal);
      transaction.onabort = () => reject(failure ?? transaction.error ?? new Error('Storage transaction stopped.'));
    });
  } finally {
    db.close();
  }
}
