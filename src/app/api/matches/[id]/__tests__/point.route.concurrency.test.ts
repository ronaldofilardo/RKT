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

beforeAll(async () => {
  ANNOTATOR_HEADERS = await makeAuthHeaders('user-ath', 'ANNOTATOR');
});

describe('POST /api/matches/[id]/point — concorrência e sequência', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockTx.pointLog.aggregate.mockResolvedValue({ _max: { sequenceNumber: null } });
  });

  it('deve retornar 409 se sequenceNumber conflita', async () => {
    mockTx.match.findFirst.mockResolvedValue(mockPointMatch());
    mockTx.pointLog.aggregate.mockResolvedValue({ _max: { sequenceNumber: 5 } });

    const res = await postPoint({
      winnerId: P1_ID, type: 'WINNER', serverId: P2_ID, sequenceNumber: 7,
    }, ANNOTATOR_HEADERS);
    const data = await res.json();

    expect(res.status).toBe(409);
    expect(data.error).toBe('SEQUENCE_CONFLICT');
    expect(data.expectedSequence).toBe(6);
  });

  it('deve registrar ponto com sequenceNumber válido', async () => {
    mockTx.match.findFirst.mockResolvedValue(mockPointMatch());
    mockTx.pointLog.aggregate.mockResolvedValue({ _max: { sequenceNumber: null } });
    mockTx.match.update.mockResolvedValue(mockPointMatch());
    mockTx.pointLog.create.mockResolvedValue({ id: 'point-1' } as any);

    const res = await postPoint({
      winnerId: P1_ID, type: 'WINNER', serverId: P2_ID, sequenceNumber: 1,
    }, ANNOTATOR_HEADERS);
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(data.scoreState).toBeDefined();
  });

  it('deve retornar 409 VERSION_CONFLICT quando version diverge', async () => {
    const { Prisma } = await import('@prisma/client');
    mockTx.match.findFirst.mockResolvedValue(mockPointMatch({ version: 1 }));
    mockTx.pointLog.aggregate.mockResolvedValue({ _max: { sequenceNumber: null } });
    mockTx.match.update.mockRejectedValue(
      new Prisma.PrismaClientKnownRequestError('Record not found', { code: 'P2025', clientVersion: '5.17.0' }),
    );

    const res = await postPoint({ winnerId: P1_ID, type: 'WINNER', serverId: P2_ID }, ANNOTATOR_HEADERS);
    const data = await res.json();

    expect(res.status).toBe(409);
    expect(data.error).toBe('VERSION_CONFLICT');
  });
});
