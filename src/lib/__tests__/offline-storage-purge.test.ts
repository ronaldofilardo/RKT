/**
 * @jest-environment jsdom
 */
import { purgeOfflineCaches } from '../offline-storage-purge';

describe('offline-storage-purge.ts', () => {
  it('aborta criação quando o banco ainda não existe (oldVersion === 0) e limpa stores existentes', async () => {
    const abort = jest.fn();
    const clear = jest.fn();
    const close = jest.fn();
    const requests: Array<Record<string, unknown>> = [];

    const openMock = jest.fn(() => {
      const req: Record<string, unknown> = {
        transaction: { abort },
        result: {
          objectStoreNames: { contains: () => true },
          transaction: () => {
            const tx: Record<string, unknown> = {
              objectStore: () => ({
                clear: () => {
                  clear();
                  queueMicrotask(() => (tx.oncomplete as (() => void) | undefined)?.());
                },
              }),
            };
            return tx;
          },
          close,
        },
      };
      requests.push(req);
      return req;
    });

    Object.defineProperty(window, 'indexedDB', {
      configurable: true,
      value: { open: openMock },
    });

    const pending = purgeOfflineCaches();
    expect(openMock).toHaveBeenCalledWith('racket_pending_matches');
    expect(openMock).toHaveBeenCalledWith('racket-offline-db');

    (requests[0].onupgradeneeded as (e: { oldVersion: number }) => void)({ oldVersion: 0 });
    (requests[1].onsuccess as () => void)();
    await pending;

    expect(abort).toHaveBeenCalledTimes(1);
    expect(clear).toHaveBeenCalledTimes(2);
    expect(close).toHaveBeenCalledTimes(1);
  });
});
