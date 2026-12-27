jest.mock('@/lib/jwt-client', () => ({
  decodeJwtPayload: jest.fn(),
}));

import { makeRequest } from './middlewareTestKit';

describe('CONTRACT: middleware — getAuthToken (Fase 1 caracterização)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('deve priorizar o token do header bearer quando houver', async () => {
    const { getAuthToken } = await import('@/middleware');
    const request = makeRequest({
      pathname: '/dashboard',
      authorization: 'Bearer header-token',
      cookies: { rkt_access_token: 'rkt-cookie-token' },
    });
    expect(getAuthToken(request)).toBe('header-token');
  });

  it('deve ler o token do cookie rkt_access_token quando não houver header bearer', async () => {
    const { getAuthToken } = await import('@/middleware');
    const request = makeRequest({
      pathname: '/dashboard',
      cookies: { rkt_access_token: 'rkt-cookie-token' },
    });
    expect(getAuthToken(request)).toBe('rkt-cookie-token');
  });

  it('deve ignorar cookie legado access_token isolado (SB-04)', async () => {
    const { getAuthToken } = await import('@/middleware');
    const request = makeRequest({
      pathname: '/dashboard',
      cookies: { access_token: 'legacy-cookie-token' },
    });
    expect(getAuthToken(request)).toBeNull();
  });

  it('deve retornar null quando não houver header nem cookie', async () => {
    const { getAuthToken } = await import('@/middleware');
    const request = makeRequest({ pathname: '/dashboard' });
    expect(getAuthToken(request)).toBeNull();
  });

  it('deve tratar bearer com case sensitivity (Bearer vs bearer)', async () => {
    const { getAuthToken } = await import('@/middleware');
    const request = makeRequest({
      pathname: '/dashboard',
      authorization: 'bearer lowercase',
    });
    expect(getAuthToken(request)).toBeNull();
  });
});
