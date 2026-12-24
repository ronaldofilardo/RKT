/**
 * @jest-environment jsdom
 */
import {
  acquireLocalStorageLockToken,
  releaseLocalStorageLock,
  withLocalStorageLock,
} from '../offlineStorageSync';

const LOCK_KEY = 'pendingMatchSyncs.lock';

describe('offlineStorageSync — ownership de lock cross-tab', () => {
  beforeEach(() => localStorage.clear());

  it('não apaga o lock se outra aba já assumiu um token diferente', () => {
    const tokenA = acquireLocalStorageLockToken();
    const tokenB = `${Date.now()}:tab-b`;
    localStorage.setItem(LOCK_KEY, tokenB);

    releaseLocalStorageLock(tokenA ?? undefined);

    expect(localStorage.getItem(LOCK_KEY)).toBe(tokenB);
  });

  it('apaga o lock quando o token coincide com o dono atual', () => {
    const token = acquireLocalStorageLockToken();

    releaseLocalStorageLock(token ?? undefined);

    expect(localStorage.getItem(LOCK_KEY)).toBeNull();
  });

  it('withLocalStorageLock rejeita execução concorrente com LOCK_HELD', async () => {
    acquireLocalStorageLockToken();
    await expect(withLocalStorageLock(async () => 'ok')).rejects.toThrow('LOCK_HELD');
  });
});
