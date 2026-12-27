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
import { prisma } from '@/lib/prisma';
import { getMatch, getMatchScoreEdits } from '@/services/matchService';
import { makePointLog, makeReportReq, mockMatch } from './reportTestKit';

const mockJwtVerify = jwtVerify as jest.MockedFunction<typeof jwtVerify>;
const mockGetMatch = getMatch as jest.MockedFunction<typeof getMatch>;
const mockGetMatchScoreEdits = getMatchScoreEdits as jest.MockedFunction<typeof getMatchScoreEdits>;

const WINNERS = ['p1', 'p2'];
const POINT_TYPES = ['DOUBLE_FAULT', 'ACE', 'ACE', 'ACE', 'ACE'];

describe('GET /api/matches/[id]/report — regressão: PointLog como fonte de verdade', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockJwtVerify.mockImplementation(async () => ({
      payload: { sub: 'p1', role: 'ANNOTATOR' },
    } as any));
    mockGetMatchScoreEdits.mockResolvedValue([]);
  });

  it('quando PointLog > scoreState.history, reconstrói TODOS os PointLog na timeline', async () => {
    const pointLogs = Array.from({ length: 24 }).map((_, i) =>
      makePointLog(`log-${i + 1}`, i, WINNERS[i % 2], POINT_TYPES[i % 5]),
    );
    (prisma.pointLog.findMany as jest.Mock).mockResolvedValue(pointLogs);
    mockGetMatch.mockResolvedValue(mockMatch({
      createdByUserId: 'p1',
      player1: { id: 'p1', name: 'Player 1' },
      player2: { id: 'p2', name: 'Player 2' },
    }) as any);

    const res = await GET(makeReportReq('p1', 'ANNOTATOR'), { params: Promise.resolve({ id: 'match-1' }) });
    expect(res.status).toBe(200);

    const data = await res.json();
    expect(data.timelinePoints).toHaveLength(24);
    expect(data.timelinePoints[0].pointId).toBe('log-1');
    expect(data.timelinePoints[23].pointId).toBe('log-24');
    expect(data.timelinePoints.every((p: any) => p.rallyDetails?.situacao === 'saque')).toBe(true);
  });

  it('partida sem scoreEdits permanece no caminho nominal (scoreEditsCount=0, sem segmentBreak)', async () => {
    (prisma.pointLog.findMany as jest.Mock).mockResolvedValue([makePointLog('solo-1', 0, 'p1', 'ACE')]);
    mockGetMatchScoreEdits.mockResolvedValue([]);
    mockGetMatch.mockResolvedValue(mockMatch({
      createdByUserId: 'p1',
      player1: { id: 'p1', name: 'Player 1' },
      player2: { id: 'p2', name: 'Player 2' },
    }) as any);

    const res = await GET(makeReportReq('p1', 'ANNOTATOR'), { params: Promise.resolve({ id: 'match-1' }) });
    expect(res.status).toBe(200);

    const data = await res.json();
    expect(data.scoreEditsCount).toBe(0);
    expect(data.timelinePoints).toHaveLength(1);
    expect(data.timelinePoints[0].pointId).toBe('solo-1');
    expect(data.timelinePoints[0].segmentBreak).toBeUndefined();
  });
});
