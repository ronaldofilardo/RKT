const mockWithAccessHandler = jest.fn();
const mockTournamentFindUnique = jest.fn();
const mockMatchFindFirst = jest.fn();
const mockMatchUpdate = jest.fn();

jest.mock('@/lib/access-handler', () => ({
  withAccessHandler: (...args: unknown[]) => mockWithAccessHandler(...args),
}));
jest.mock('@/lib/prisma', () => ({
  prisma: {
    tournament: { findUnique: (...args: unknown[]) => mockTournamentFindUnique(...args) },
    match: {
      findFirst: (...args: unknown[]) => mockMatchFindFirst(...args),
      update: (...args: unknown[]) => mockMatchUpdate(...args),
    },
  },
}));

import { NextRequest } from 'next/server';
import { POST } from '../route';

function callPost(id: string, body: unknown) {
  return POST(new NextRequest(`http://localhost/api/tournaments/${id}/matches`, {
    method: 'POST',
    body: JSON.stringify(body),
  }), { params: Promise.resolve({ id }) });
}

describe('POST /api/tournaments/[id]/matches', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockWithAccessHandler.mockImplementation((_req, _action, _resolver, handler) => handler({}));
  });

  it('retorna 400 para payload inválido', async () => {
    expect((await callPost('t-1', { matchId: '' })).status).toBe(400);
  });

  it('retorna 404 quando torneio não existe', async () => {
    mockTournamentFindUnique.mockResolvedValueOnce(null);
    expect((await callPost('t-missing', { matchId: 'm-1' })).status).toBe(404);
  });

  it('retorna 409 quando torneio está arquivado', async () => {
    mockTournamentFindUnique.mockResolvedValueOnce({ id: 't-1', ctId: 'ct-1', status: 'ARCHIVED' });
    expect((await callPost('t-1', { matchId: 'm-1' })).status).toBe(409);
  });

  it('retorna 404 quando partida não pertence ao CT', async () => {
    mockTournamentFindUnique.mockResolvedValueOnce({ id: 't-1', ctId: 'ct-1', name: 'Open', status: 'ACTIVE' });
    mockMatchFindFirst.mockResolvedValueOnce(null);
    expect((await callPost('t-1', { matchId: 'm-other' })).status).toBe(404);
  });

  it('retorna 200 e vincula partida ao torneio', async () => {
    mockTournamentFindUnique.mockResolvedValueOnce({ id: 't-1', ctId: 'ct-1', name: 'Open', status: 'ACTIVE' });
    mockMatchFindFirst.mockResolvedValueOnce({ id: 'm-1' });
    mockMatchUpdate.mockResolvedValueOnce({ id: 'm-1', tournamentId: 't-1', tournamentName: 'Open' });
    const res = await callPost('t-1', { matchId: 'm-1' });
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ id: 'm-1', tournamentId: 't-1', tournamentName: 'Open' });
  });
});
