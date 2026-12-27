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
import { makePointLog, makeReportReq, makeScoreSnap, mockMatch } from './reportTestKit';

const mockJwtVerify = jwtVerify as jest.MockedFunction<typeof jwtVerify>;
const mockGetMatch = getMatch as jest.MockedFunction<typeof getMatch>;
const mockGetMatchScoreEdits = getMatchScoreEdits as jest.MockedFunction<typeof getMatchScoreEdits>;

describe('GET /api/matches/[id]/report — segmentos separados por MatchScoreEdit', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockJwtVerify.mockImplementation(async () => ({
      payload: { sub: 'p1', role: 'ANNOTATOR' },
    } as any));
  });

  it('particiona PointLog em dois segmentos pela edição e marca o primeiro ponto do segmento final com segmentBreak', async () => {
    const editEditedAt = new Date(Date.UTC(2026, 7, 1, 10, 0, 5));
    const pointLogs = [
      makePointLog('log-A1', 0, 'p1'),
      makePointLog('log-A2', 1, 'p2'),
      makePointLog('log-A3', 2, 'p1'),
      makePointLog('log-B1', 10, 'p2'),
      makePointLog('log-B2', 11, 'p1'),
    ];
    (prisma.pointLog.findMany as jest.Mock).mockResolvedValue(pointLogs);

    const previousScoreState = makeScoreSnap(6, 4, 3, 2, 1);
    const newScoreState = makeScoreSnap(0, 0, 0, 0, 1);
    mockGetMatchScoreEdits.mockResolvedValue([{
      id: 'edit-1',
      editedAt: editEditedAt,
      editedByUserId: 'p1',
      previousScoreState,
      newScoreState,
      note: 'placar corrigido: 6x4 no 1o set, início do novo game/set',
    }]);
    mockGetMatch.mockResolvedValue(mockMatch({
      createdByUserId: 'p1',
      player1: { id: 'p1', name: 'Player 1' },
      player2: { id: 'p2', name: 'Player 2' },
      scoreState: newScoreState,
    }) as any);

    const res = await GET(makeReportReq('p1', 'ANNOTATOR'), { params: Promise.resolve({ id: 'match-1' }) });
    expect(res.status).toBe(200);

    const data = await res.json();
    expect(data.scoreEditsCount).toBe(1);
    expect(data.timelinePoints).toHaveLength(5);
    expect(data.timelinePoints.map((p: any) => p.pointId)).toEqual(['log-A1', 'log-A2', 'log-A3', 'log-B1', 'log-B2']);
    expect(data.timelinePoints.map((p: any) => p.pointNumber)).toEqual([1, 2, 3, 4, 5]);
    expect(data.timelinePoints[3].pointId).toBe('log-B1');
    expect(data.timelinePoints[3].segmentBreak).toEqual({
      editedAt: editEditedAt.toISOString(),
      previousLabel: 'Set 1 · Game 6x4 · 40x30',
      newLabel: 'Set 1 · Game 0x0 · 0x0',
      editedByUserId: 'p1',
      note: 'placar corrigido: 6x4 no 1o set, início do novo game/set',
    });
    expect([0, 1, 2, 4].map((i) => data.timelinePoints[i].segmentBreak)).toEqual([undefined, undefined, undefined, undefined]);
    expect(data.timelinePoints.every((p: any) => p.rallyDetails?.situacao === 'saque')).toBe(true);
  });

  it('com múltiplas edições, particiona em N+1 segmentos e marca cada fronteira (exceto pontos sem log pós-fronteira)', async () => {
    const e1 = new Date(Date.UTC(2026, 7, 1, 10, 0, 5));
    const e2 = new Date(Date.UTC(2026, 7, 1, 10, 0, 15));
    const snap = makeScoreSnap();
    (prisma.pointLog.findMany as jest.Mock).mockResolvedValue([
      makePointLog('L-A1', 0), makePointLog('L-A2', 2),
      makePointLog('L-B1', 7), makePointLog('L-B2', 9),
      makePointLog('L-C1', 20), makePointLog('L-C2', 22),
    ]);
    mockGetMatchScoreEdits.mockResolvedValue([
      { id: 'edit-1', editedAt: e1, editedByUserId: 'p1', previousScoreState: snap, newScoreState: snap, note: null },
      { id: 'edit-2', editedAt: e2, editedByUserId: 'p1', previousScoreState: snap, newScoreState: snap, note: null },
    ]);
    mockGetMatch.mockResolvedValue(mockMatch({
      createdByUserId: 'p1',
      player1: { id: 'p1', name: 'Player 1' },
      player2: { id: 'p2', name: 'Player 2' },
      scoreState: snap,
    }) as any);

    const res = await GET(makeReportReq('p1', 'ANNOTATOR'), { params: Promise.resolve({ id: 'match-1' }) });
    expect(res.status).toBe(200);

    const data = await res.json();
    expect(data.scoreEditsCount).toBe(2);
    expect(data.timelinePoints).toHaveLength(6);
    expect(data.timelinePoints.map((p: any) => p.pointId)).toEqual(['L-A1', 'L-A2', 'L-B1', 'L-B2', 'L-C1', 'L-C2']);
    expect(data.timelinePoints[2].segmentBreak).toEqual({
      editedAt: e1.toISOString(),
      previousLabel: 'Set 1 · Game 0x0 · 0x0',
      newLabel: 'Set 1 · Game 0x0 · 0x0',
      editedByUserId: 'p1',
    });
    expect(data.timelinePoints[4].segmentBreak).toEqual({
      editedAt: e2.toISOString(),
      previousLabel: 'Set 1 · Game 0x0 · 0x0',
      newLabel: 'Set 1 · Game 0x0 · 0x0',
      editedByUserId: 'p1',
    });
    expect(data.timelinePoints[0].segmentBreak).toBeUndefined();
    expect(data.timelinePoints[5].segmentBreak).toBeUndefined();
  });
});
