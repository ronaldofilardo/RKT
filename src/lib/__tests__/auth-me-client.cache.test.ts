/**
 * @jest-environment jsdom
 */
import { clearAuthMeCache, fetchAuthMe } from '../auth-me-client';

describe('auth-me-client cache', () => {
  beforeEach(() => {
    clearAuthMeCache();
    jest.restoreAllMocks();
  });

  test('fetchAuthMe solicita /api/auth/me com cache no-store e clearAuthMeCache invalida sem novo fetch', async () => {
    const fetchMock = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ activeArea: 'ATLETA' }),
    });
    global.fetch = fetchMock as unknown as typeof fetch;

    await fetchAuthMe();
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith('/api/auth/me', { cache: 'no-store' });

    await fetchAuthMe();
    expect(fetchMock).toHaveBeenCalledTimes(1);

    clearAuthMeCache();
    expect(fetchMock).toHaveBeenCalledTimes(1);

    await fetchAuthMe();
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
