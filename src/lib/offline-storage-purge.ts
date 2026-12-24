import { logger } from './logger';

function clearExistingDbStores(dbName: string, storeNames: string[]): Promise<void> {
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(dbName);
      req.onupgradeneeded = (event) => {
        if (event.oldVersion === 0) {
          req.transaction?.abort();
          resolve();
        }
      };
      req.onerror = () => resolve();
      req.onsuccess = () => {
        const db = req.result;
        const clears = storeNames
          .filter((name) => db.objectStoreNames.contains(name))
          .map(
            (name) =>
              new Promise<void>((done) => {
                const tx = db.transaction(name, 'readwrite');
                tx.oncomplete = () => done();
                tx.onerror = () => done();
                tx.onabort = () => done();
                tx.objectStore(name).clear();
              }),
          );
        void Promise.all(clears).finally(() => {
          db.close();
          resolve();
        });
      };
    } catch (err) {
      logger.warn(`[purgeOfflineCaches] Erro ao limpar ${dbName}:`, err);
      resolve();
    }
  });
}

export async function purgeOfflineCaches(): Promise<void> {
  if (typeof window === 'undefined' || typeof indexedDB === 'undefined') {
    return;
  }
  try {
    localStorage.removeItem('pendingMatchSyncs');
  } catch (err) {
    logger.warn('[purgeOfflineCaches] Erro ao limpar pendingMatchSyncs:', err);
  }
  await Promise.all([
    clearExistingDbStores('racket_pending_matches', ['pending_matches']),
    clearExistingDbStores('racket-offline-db', ['optimistic-queue', 'optimistic-comment-queue']),
  ]);
}
