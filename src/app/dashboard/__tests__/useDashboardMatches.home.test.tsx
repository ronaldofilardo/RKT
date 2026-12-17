/**
 * @jest-environment jsdom
 */
import { renderHook, waitFor } from '@testing-library/react';
import { useDashboardData } from '@/app/dashboard/hooks/useDashboardMatches';
import { flushPendingAbandons } from '@/hooks/useSessionManager.pending-abandon';

jest.mock('@/lib/auth-client', () => ({
  readAuthState: jest.fn(() => ({ userRole: 'ANNOTATOR', userId: 'u1' })),
  ensureAuthCookie: jest.fn(() => true),
  redirectToLogin: jest.fn(),
}));
jest.mock('@/lib/jwt-client', () => ({
  isTokenExpired: jest.fn(() => false),
}));
jest.mock('@/hooks/useSessionManager.pending-abandon', () => ({
  flushPendingAbandons: jest.fn(() => Promise.resolve()),
}));

describe('useDashboardData (home skipMatches e paralelismo)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    sessionStorage.setItem('access_token', 'token');
    sessionStorage.setItem('user_role', 'ANNOTATOR');
    sessionStorage.setItem('user_id', 'u1');
  });

  it('na view dashboard não busca /api/matches e executa flushPendingAbandons', async () => {
    global.fetch = jest.fn() as unknown as typeof fetch;

    const { result } = renderHook(() => useDashboardData(undefined, 'dashboard'));

    expect(result.current.loading).toBe(false);
    await waitFor(() => expect(flushPendingAbandons).toHaveBeenCalledTimes(1));
    expect(global.fetch).not.toHaveBeenCalled();
  });

  it('na view history busca /api/matches e /api/matches/suspended-sessions', async () => {
    const urls: string[] = [];
    global.fetch = jest.fn((input: unknown) => {
      urls.push(String(input));
      return Promise.resolve({
        ok: true,
        status: 200,
        json: () => Promise.resolve({ data: { matches: [], nextCursor: null } }),
      }) as unknown as Promise<Response>;
    }) as unknown as typeof fetch;

    const { result } = renderHook(() => useDashboardData(undefined, 'history'));

    await waitFor(() => expect(result.current.loading).toBe(false));
    await waitFor(() => expect(urls).toHaveLength(2));
    expect(urls).toContainEqual(expect.stringContaining('/api/matches?limit=50'));
    expect(urls).toContainEqual(expect.stringContaining('/api/matches/suspended-sessions'));
  });
});
