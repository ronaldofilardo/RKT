jest.mock('@/lib/session-version.logic', () => ({ isSessionCurrent: jest.fn().mockResolvedValue(true), invalidateSessionCache: jest.fn() }));
jest.mock('@/lib/prisma', () => ({
  prisma: {
    pointLog: { findMany: jest.fn().mockResolvedValue([]) },
    matchComment: { findMany: jest.fn().mockResolvedValue([]) },
  },
}));
jest.mock('@/services/matchService', () => ({
  getMatch: jest.fn(),
  findAbandonedSessionSnapshot: jest.fn().mockResolvedValue(null),
  getMatchScoreEdits: jest.fn().mockResolvedValue([]),
}));
jest.mock('@/services/accessService', () => require('./reportTestKit').createReportAccessMock());
jest.mock('jose', () => ({ jwtVerify: jest.fn() }));
jest.mock('@/core/scoring/engine', () => require('./reportTestKit').createReportEngineMock());

import { GET } from '@/app/api/matches/[id]/report/route';
import { jwtVerify } from 'jose';
import { getMatch, getMatchScoreEdits } from '@/services/matchService';
import { makeReportReq, mockMatch } from './reportTestKit';

const mockJwtVerify = jwtVerify as jest.MockedFunction<typeof jwtVerify>;
const mockGetMatch = getMatch as jest.MockedFunction<typeof getMatch>;
const mockGetMatchScoreEdits = getMatchScoreEdits as jest.MockedFunction<typeof getMatchScoreEdits>;

describe('GET /api/matches/[id]/report — autorização (regressão: anotador ≠ jogador)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockJwtVerify.mockImplementation(async () => ({
      payload: { sub: 'current-user', role: 'ANNOTATOR' },
    } as any));
    mockGetMatchScoreEdits.mockResolvedValue([]);
  });

  it('bloqueia (403) quando usuário é player1 mas não é o criador da anotação', async () => {
    mockGetMatch.mockResolvedValue(mockMatch({ player1: { id: 'current-user', name: 'P1' } }) as any);

    const res = await GET(makeReportReq(), { params: Promise.resolve({ id: 'match-1' }) });
    expect(res.status).toBe(403);
  });

  it('bloqueia (403) quando usuário é player2 mas não é o criador da anotação', async () => {
    mockGetMatch.mockResolvedValue(mockMatch({ player2: { id: 'current-user', name: 'P2' } }) as any);

    const res = await GET(makeReportReq(), { params: Promise.resolve({ id: 'match-1' }) });
    expect(res.status).toBe(403);
  });

  it('permite acesso quando usuário é o CRIADOR da partida (regressão do bug 403 em Partidas Anotadas)', async () => {
    mockGetMatch.mockResolvedValue(mockMatch({
      player1: { id: 'athlete-1', name: 'Atleta 1' },
      player2: { id: 'athlete-2', name: 'Atleta 2' },
      createdByUserId: 'current-user',
    }) as any);

    const res = await GET(makeReportReq(), { params: Promise.resolve({ id: 'match-1' }) });
    expect(res.status).toBe(200);
  });

  it('permite acesso quando usuário é staff (ADMIN)', async () => {
    mockGetMatch.mockResolvedValue(mockMatch({
      player1: { id: 'p1', name: 'P1' },
      player2: { id: 'p2', name: 'P2' },
      createdByUserId: 'creator-1',
    }) as any);

    const res = await GET(makeReportReq('other-user', 'ADMIN'), { params: Promise.resolve({ id: 'match-1' }) });
    expect(res.status).toBe(403);
  });

  it('bloqueia (403) quando usuário não é player, nem criador, nem staff', async () => {
    mockGetMatch.mockResolvedValue(mockMatch({
      player1: { id: 'p1', name: 'P1' },
      player2: { id: 'p2', name: 'P2' },
      createdByUserId: 'creator-1',
    }) as any);

    const res = await GET(makeReportReq('random-user', 'ANNOTATOR'), { params: Promise.resolve({ id: 'match-1' }) });
    expect(res.status).toBe(403);
  });

  it('retorna 404 quando partida não existe', async () => {
    mockGetMatch.mockResolvedValue(null as any);

    const res = await GET(makeReportReq(), { params: Promise.resolve({ id: 'nonexistent' }) });
    expect(res.status).toBe(404);
  });
});
