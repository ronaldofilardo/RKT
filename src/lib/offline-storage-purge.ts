import { logger } from './logger';

function clearExistingDbStores(dbName: string, storeNames: string[]): void {
  try {
    const req = indexedDB.open(dbName);
    req.onupgradeneeded = (event) => {
      // Nunca cria um banco vazio sem object stores caso ele ainda não exista.
      if (event.oldVersion === 0) {
        req.transaction?.abort();
      }
    };
    req.onerror = () => {};
    req.onsuccess = () => {
      const db = req.result;
      for (const storeName of storeNames) {
        if (db.objectStoreNames.contains(storeName)) {
          const tx = db.transaction(storeName, 'readwrite');
          tx.objectStore(storeName).clear();
        }
      }
      db.close();
    };
  } catch (err) {
    logger.warn(`[purgeOfflineCaches] Erro ao limpar ${dbName}:`, err);
  }
}

export async function purgeOfflineCaches(): Promise<void> {
  if (typeof window === 'undefined' || typeof indexedDB === 'undefined') {
    return;
  }

  clearExistingDbStores('racket_pending_matches', ['pending_matches']);
  clearExistingDbStores('racket-offline-db', ['optimistic-queue', 'optimistic-comment-queue']);
}

