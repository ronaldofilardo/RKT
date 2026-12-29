import {
  SESSION_CACHE_TTL_MS,
  SESSION_VERSION_CACHE_TTL_MS,
  checkSessionStatus,
  invalidateSessionCache,
  isSessionCurrent,
} from '@/lib/session-version.logic';
import { prisma } from '@/lib/prisma';

jest.mock('@/lib/prisma', () => ({
  prisma: { user: { findUnique: jest.fn() } },
}));

const findUnique = prisma.user.findUnique as unknown as jest.Mock;
const T0 = 1_000_000;

describe('session-version.logic', () => {
  beforeEach(() => {
    invalidateSessionCache();
    findUnique.mockReset();
    findUnique.mockResolvedValue({ sessionVersion: 3, isActive: true });
    jest.spyOn(console, 'warn').mockImplementation(() => undefined);
  });

  it('mantém SESSION_CACHE_TTL_MS em 60s para getActor e SESSION_VERSION_CACHE_TTL_MS em 0', () => {
    expect(SESSION_CACHE_TTL_MS).toBe(60_000);
    expect(SESSION_VERSION_CACHE_TTL_MS).toBe(0);
  });

  it('token sem sv é INVALID (fail-closed) e não consulta o banco', async () => {
    await expect(checkSessionStatus('u1', undefined, T0)).resolves.toBe('INVALID');
    await expect(isSessionCurrent('u1', undefined, T0)).resolves.toBe(false);
    expect(findUnique).not.toHaveBeenCalled();
  });

  it('classifica CURRENT quando sv >= banco e REVOKED quando sv < banco', async () => {
    await expect(checkSessionStatus('u1', 3, T0)).resolves.toBe('CURRENT');
    await expect(checkSessionStatus('u1', 4, T0)).resolves.toBe('CURRENT');
    await expect(checkSessionStatus('u1', 2, T0)).resolves.toBe('REVOKED');
  });

  it('conta inativa ou inexistente retorna INVALID', async () => {
    findUnique.mockResolvedValueOnce({ sessionVersion: 0, isActive: false });
    await expect(checkSessionStatus('u1', 0, T0)).resolves.toBe('INVALID');
    findUnique.mockResolvedValueOnce(null);
    await expect(checkSessionStatus('u1', 0, T0)).resolves.toBe('INVALID');
  });

  it('reflete revogação imediatamente sem janela de cache (multi-instância)', async () => {
    await expect(isSessionCurrent('u1', 3, T0)).resolves.toBe(true);
    findUnique.mockResolvedValue({ sessionVersion: 4, isActive: true });
    await expect(isSessionCurrent('u1', 3, T0 + 1)).resolves.toBe(false);
    expect(findUnique).toHaveBeenCalledTimes(2);
  });

  it('falha de leitura é fail-closed (INVALID)', async () => {
    jest.spyOn(console, 'error').mockImplementation(() => undefined);
    findUnique.mockRejectedValue(new Error('db down'));
    await expect(checkSessionStatus('u1', 3, T0)).resolves.toBe('INVALID');
    await expect(isSessionCurrent('u1', 3, T0)).resolves.toBe(false);
  });
});
