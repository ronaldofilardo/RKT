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
import { P1_ID, P2_ID, PREF_P1_ID, PREF_P2_ID, mockPointMatch, postPoint } from './pointTestKit';

let ANNOTATOR_HEADERS: Record<string, string> = {};

beforeAll(async () => {
  ANNOTATOR_HEADERS = await makeAuthHeaders('user-ath', 'ANNOTATOR');
});

describe('POST /api/matches/[id]/point — gravação', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockTx.pointLog.aggregate.mockResolvedValue({ _max: { sequenceNumber: null } });
  });

  it('retorna o mesmo log sem reaplicar o ponto quando clientEventId já existe', async () => {
    mockTx.match.findFirst.mockResolvedValue(mockPointMatch({
      version: 4,
      scoreState: { sets: [], currentGame: {}, server: 'player1', isFinished: false, winner: null },
    }));
    mockTx.pointLog.findFirst.mockResolvedValue({ id: 'point-existing' });

    const res = await postPoint({
      winnerId: P1_ID, type: 'WINNER', serverId: P2_ID, clientEventId: 'client-event-1', sequenceNumber: 5,
    }, ANNOTATOR_HEADERS);
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(body.pointLogId).toBe('point-existing');
    expect(body.version).toBe(4);
    expect(mockTx.match.update).not.toHaveBeenCalled();
    expect(mockTx.pointLog.create).not.toHaveBeenCalled();
    expect(mockTx.pointLog.count).not.toHaveBeenCalled();
  });

  it('deve registrar ponto e retornar novo estado', async () => {
    mockTx.match.findFirst.mockResolvedValue(mockPointMatch());
    mockTx.match.update.mockResolvedValue(mockPointMatch());
    mockTx.pointLog.create.mockResolvedValue({ id: 'point-1' } as any);

    const res = await postPoint({ winnerId: P1_ID, type: 'WINNER', serverId: P2_ID }, ANNOTATOR_HEADERS);
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(data.scoreState).toBeDefined();
    expect(mockTx.pointLog.create).toHaveBeenCalledWith({
      data: expect.objectContaining({ matchId: 'match-1', winnerId: P1_ID, type: 'WINNER', serverId: P2_ID }),
    });
  });

  it('deve persistir scoreState no formato {state, history} para que o relatorio reconstrua a timeline', async () => {
    mockTx.match.findFirst.mockResolvedValue(mockPointMatch());
    mockTx.match.update.mockResolvedValue(mockPointMatch());
    mockTx.pointLog.create.mockResolvedValue({ id: 'point-1' } as any);

    const res = await postPoint({ winnerId: P1_ID, type: 'WINNER', serverId: P2_ID }, ANNOTATOR_HEADERS);
    expect(res.status).toBe(200);
    expect(mockTx.match.update).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({
        scoreState: expect.objectContaining({ state: expect.any(Object), history: expect.any(Array) }),
      }),
    }));
  });

  it('deve aceitar winnerId e serverId em formato prefixed UUID', async () => {
    mockTx.match.findFirst.mockResolvedValue(mockPointMatch({
      player1Id: PREF_P1_ID, player2Id: PREF_P2_ID, initialServerId: PREF_P1_ID,
    }));
    mockTx.match.update.mockResolvedValue(mockPointMatch());
    mockTx.pointLog.create.mockResolvedValue({ id: 'point-1' } as any);

    const res = await postPoint({
      winnerId: PREF_P1_ID, type: 'UNFORCED_ERROR', serverId: PREF_P2_ID,
    }, ANNOTATOR_HEADERS);
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(data.scoreState).toBeDefined();
    expect(mockTx.pointLog.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        matchId: 'match-1', winnerId: PREF_P1_ID, type: 'UNFORCED_ERROR', serverId: PREF_P2_ID,
      }),
    });
  });
});
