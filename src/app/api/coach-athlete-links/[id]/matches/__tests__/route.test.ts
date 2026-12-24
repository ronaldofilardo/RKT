const mockWithAccessHandler = jest.fn();
const mockLinkFindFirst = jest.fn();
const mockMatchFindMany = jest.fn();

jest.mock('@/lib/access-handler', () => ({
  withAccessHandler: (...args: unknown[]) => mockWithAccessHandler(...args),
}));
jest.mock('@/lib/prisma', () => ({
  prisma: {
    coachAthleteLink: { findFirst: (...args: unknown[]) => mockLinkFindFirst(...args) },
    match: { findMany: (...args: unknown[]) => mockMatchFindMany(...args) },
  },
}));

import { NextRequest } from 'next/server';
import { GET } from '../route';

function callGet(id: string) {
  return GET(new NextRequest(`http://localhost/api/coach-athlete-links/${id}/matches`), {
    params: Promise.resolve({ id }),
  });
}

describe('GET /api/coach-athlete-links/[id]/matches', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockWithAccessHandler.mockImplementation((_req, _action, _resolver, handler) => handler({}));
  });

  it('retorna 404 quando vínculo ativo não existe', async () => {
    mockLinkFindFirst.mockResolvedValueOnce(null);
    const res = await callGet('l-missing');
    expect(res.status).toBe(404);
  });

  it('retorna 200 com partidas do atleta vinculado', async () => {
    mockLinkFindFirst.mockResolvedValueOnce({ playerId: 'p-1' });
    mockMatchFindMany.mockResolvedValueOnce([{ id: 'm-1' }]);
    const res = await callGet('l-1');
    const body = await res.json();
    expect(res.status).toBe(200);
    expect(body.items).toEqual([{ id: 'm-1' }]);
    expect(mockMatchFindMany).toHaveBeenCalledWith(expect.objectContaining({ take: 50 }));
  });
});
