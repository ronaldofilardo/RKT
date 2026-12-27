const mockTx = require('./doublesTestKit').createDoublesMockTx();

jest.mock('@/lib/session-version.logic', () => ({ isSessionCurrent: jest.fn().mockResolvedValue(true), invalidateSessionCache: jest.fn() }));
jest.mock('@/lib/prisma', () => ({
  prisma: {
    match: { findFirst: jest.fn(), findUnique: jest.fn(), update: jest.fn() },
    $transaction: jest.fn((cb: any) => cb(mockTx)),
  },
}));

import { POST as pointPOST } from '../point/route';
import { makeAuthHeaders } from '@/test-helpers/auth';
import { INTRUDER_ID, P1_ID, P2_ID, baseDoublesMatch, makeDoublesReq } from './doublesTestKit';

let ANNOTATOR_HEADERS: Record<string, string> = {};

beforeAll(async () => {
  ANNOTATOR_HEADERS = await makeAuthHeaders('user-annotator', 'ANNOTATOR');
});

beforeEach(() => {
  jest.clearAllMocks();
});

describe('Doubles API — POST /api/matches/[id]/point (Pontos em Duplas)', () => {
  it('rejeita ponto com hitterId que não pertence a nenhum dos quatro atletas', async () => {
    mockTx.match.findFirst.mockResolvedValue(baseDoublesMatch);
    const req = makeDoublesReq('point', 'POST', {
      winnerId: P1_ID,
      serverId: P1_ID,
      type: 'WINNER',
      hitterId: INTRUDER_ID,
      version: 1,
    }, ANNOTATOR_HEADERS);

    const res = await pointPOST(req, { params: Promise.resolve({ id: 'match-doubles-1' }) });
    expect(res.status).toBe(400);
    const data = await res.json();
    expect(data.error).toBe('INVALID_HITTER');
  });

  it('rejeita ACE atribuído ao lado recebedor em duplas', async () => {
    mockTx.match.findFirst.mockResolvedValue(baseDoublesMatch);
    const req = makeDoublesReq('point', 'POST', {
      winnerId: P2_ID,
      serverId: P1_ID,
      type: 'ACE',
      version: 1,
    }, ANNOTATOR_HEADERS);

    const res = await pointPOST(req, { params: Promise.resolve({ id: 'match-doubles-1' }) });
    expect(res.status).toBe(400);
    const data = await res.json();
    expect(data.error).toBe('ACE_WINNER_MUST_BE_SERVER');
  });

  it('grava ponto em duplas com derivação automática de serverId e annotations de duplas', async () => {
    mockTx.match.findFirst.mockResolvedValue(baseDoublesMatch);
    mockTx.pointLog.count.mockResolvedValue(0);
    mockTx.pointLog.findFirst.mockResolvedValue(null);
    mockTx.pointLog.aggregate.mockResolvedValue({ _max: { sequenceNumber: 0 } });
    mockTx.pointLog.create.mockResolvedValue({
      id: 'pl-1',
      matchId: 'match-doubles-1',
      sequenceNumber: 1,
      winnerId: P1_ID,
      serverId: P1_ID,
      type: 'WINNER',
      annotations: { hitterId: P1_ID, receiverId: P2_ID, courtSide: 'deuce' },
    });
    mockTx.match.update.mockResolvedValue({ ...baseDoublesMatch, version: 2 });

    const req = makeDoublesReq('point', 'POST', {
      winnerId: P1_ID,
      serverId: P1_ID,
      hitterId: P1_ID,
      type: 'WINNER',
      version: 1,
    }, ANNOTATOR_HEADERS);

    const res = await pointPOST(req, { params: Promise.resolve({ id: 'match-doubles-1' }) });
    expect(res.status).toBe(200);
    expect(mockTx.pointLog.create).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({
        serverId: P1_ID,
        annotations: expect.objectContaining({
          hitterId: P1_ID,
          receiverId: P2_ID,
          courtSide: 'deuce',
        }),
      }),
    }));
  });
});
