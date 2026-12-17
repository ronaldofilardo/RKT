import { NextRequest } from 'next/server';

const mockFindFirst = jest.fn();
const mockGetMatchAccess = jest.fn();
const mockCanReadMatch = jest.fn();

jest.mock('@/lib/access-handler', () => ({
  withAccessHandler: jest.fn((_req: unknown, _action: unknown, _res: unknown, handler: (ctx: { actor: unknown }) => Promise<Response>) =>
    handler({ actor: { userId: 'u-1' } })),
}));

jest.mock('@/lib/prisma', () => ({
  prisma: {
    match: { findFirst: (...args: unknown[]) => mockFindFirst(...args) },
  },
}));

jest.mock('@/services/match-access-service', () => ({
  getMatchAccess: (...args: unknown[]) => mockGetMatchAccess(...args),
}));

jest.mock('@/core/access', () => ({
  canReadMatch: (...args: unknown[]) => mockCanReadMatch(...args),
}));

import { GET } from '../route';

function makeReq(id = 'match-1') {
  return new NextRequest(`http://localhost:3000/api/matches/${id}/status`);
}

describe('GET /api/matches/[id]/status', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('retorna 400 para id inválido', async () => {
    const res = await GET(makeReq('bad!id'), { params: Promise.resolve({ id: 'bad!id' }) });
    expect(res.status).toBe(400);
    expect(mockFindFirst).not.toHaveBeenCalled();
  });

  it('retorna 404 quando partida não existe', async () => {
    mockFindFirst.mockResolvedValueOnce(null);
    mockGetMatchAccess.mockResolvedValueOnce(null);
    const res = await GET(makeReq(), { params: Promise.resolve({ id: 'match-1' }) });
    expect(res.status).toBe(404);
  });

  it('retorna 403 quando canReadMatch nega acesso', async () => {
    mockFindFirst.mockResolvedValueOnce({ id: 'match-1', state: 'SCHEDULED', openForAnnotation: false });
    mockGetMatchAccess.mockResolvedValueOnce({ createdByUserId: 'other' });
    mockCanReadMatch.mockReturnValueOnce(false);
    const res = await GET(makeReq(), { params: Promise.resolve({ id: 'match-1' }) });
    expect(res.status).toBe(403);
  });

  it('retorna 200 com status leve e Cache-Control no-store quando autorizado', async () => {
    mockFindFirst.mockResolvedValueOnce({ id: 'match-1', state: 'IN_PROGRESS', openForAnnotation: true });
    mockGetMatchAccess.mockResolvedValueOnce({ createdByUserId: 'u-1' });
    mockCanReadMatch.mockReturnValueOnce(true);
    const res = await GET(makeReq(), { params: Promise.resolve({ id: 'match-1' }) });
    expect(res.status).toBe(200);
    expect(res.headers.get('Cache-Control')).toBe('no-store');
    await expect(res.json()).resolves.toEqual({
      data: { id: 'match-1', state: 'IN_PROGRESS', openForAnnotation: true },
    });
  });
});
