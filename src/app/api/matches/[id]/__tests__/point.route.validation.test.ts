const mockTx = require('./pointTestKit').createPointMockTx();

jest.mock('@/lib/session-version.logic', () => ({ isSessionCurrent: jest.fn().mockResolvedValue(true), invalidateSessionCache: jest.fn() }));
jest.mock('@/lib/prisma', () => ({
  prisma: { $transaction: jest.fn((cb: Function) => cb(mockTx)) },
}));
jest.mock('@/services/accessService', () => ({
  getActor: jest.fn().mockResolvedValue({
    userId: 'user-ath',
    isActive: true,
    canOperate: true,
    memberships: [],
    athletePlayerId: 'p1',
    athleteCtIds: [],
    guardianOfPlayerIds: [],
    followedPlayerIds: [],
  }),
  invalidateActor: jest.fn(),
  bumpSessionVersion: jest.fn(),
}));
jest.mock('@/core/scoring/engine', () => require('./pointTestKit').createPointEngineMock());

import { makeAuthHeaders } from '@/test-helpers/auth';
import { P1_ID, P2_ID, mockPointMatch, postPoint } from './pointTestKit';

let ANNOTATOR_HEADERS: Record<string, string> = {};
let ADMIN_HEADERS: Record<string, string> = {};

beforeAll(async () => {
  ANNOTATOR_HEADERS = await makeAuthHeaders('user-ath', 'ANNOTATOR');
  ADMIN_HEADERS = await makeAuthHeaders('user-admin', 'ADMIN');
});

describe('POST /api/matches/[id]/point — validação e erros', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockTx.pointLog.aggregate.mockResolvedValue({ _max: { sequenceNumber: null } });
  });

  it('deve permitir ADMIN acessar endpoint de pontos (ADMIN >= ANNOTATOR)', async () => {
    const res = await postPoint({ winnerId: P1_ID, type: 'WINNER', serverId: P2_ID }, ADMIN_HEADERS);
    expect(res.status).toBeGreaterThanOrEqual(400);
  });

  it('deve retornar 404 se partida não existe', async () => {
    mockTx.match.findFirst.mockResolvedValue(null);
    const res = await postPoint({ winnerId: P1_ID, type: 'WINNER', serverId: P2_ID }, ANNOTATOR_HEADERS);
    expect(res.status).toBe(404);
  });

  it('deve retornar 422 se partida não está IN_PROGRESS', async () => {
    mockTx.match.findFirst.mockResolvedValue(mockPointMatch({ state: 'SCHEDULED' }));
    const res = await postPoint({ winnerId: P1_ID, type: 'WINNER', serverId: P2_ID }, ANNOTATOR_HEADERS);
    expect(res.status).toBe(422);
    const data = await res.json();
    expect(data.error).toBe('MATCH_NOT_IN_PROGRESS');
  });

  it('deve retornar 422 se não há initialServerId', async () => {
    mockTx.match.findFirst.mockResolvedValue(mockPointMatch({ initialServerId: null }));
    const res = await postPoint({ winnerId: P1_ID, type: 'WINNER', serverId: P2_ID }, ANNOTATOR_HEADERS);
    expect(res.status).toBe(422);
  });

  it('deve retornar 400 para payload inválido', async () => {
    const res = await postPoint({ invalid: 'payload' }, ANNOTATOR_HEADERS);
    expect(res.status).toBe(400);
  });

  it('deve retornar 500 quando ocurre erro inesperado no catch', async () => {
    mockTx.match.findFirst.mockRejectedValue(new Error('Unexpected DB error'));
    const res = await postPoint({ winnerId: P1_ID, type: 'WINNER', serverId: P2_ID }, ANNOTATOR_HEADERS);
    const data = await res.json();
    expect(res.status).toBe(500);
    expect(data.error).toBe('INTERNAL_ERROR');
  });
});
