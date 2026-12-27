jest.mock('@/lib/session-version.logic', () => ({
  isSessionCurrent: jest.fn().mockResolvedValue(true),
  invalidateSessionCache: jest.fn(),
}));
jest.mock('@/lib/prisma', () => jest.requireActual('./stateRouteTestKit').makePrismaMock());
jest.mock('@/core/scoring/engine', () => jest.requireActual('./stateRouteTestKit').makeScoringEngineMock());
jest.mock('@/services/accessService', () => jest.requireActual('./stateRouteTestKit').makeAccessServiceMock());

import { prisma } from '@/lib/prisma';
import { makeAuthHeaders } from '@/test-helpers/auth';
import { callPatchState, makeMatchFixture, makeStateReq } from './stateRouteTestKit';

const mockPrisma = prisma as any;
const ANNOTATOR_HEADERS: Record<string, string> = {};
const ADMIN_HEADERS: Record<string, string> = {};

beforeAll(async () => {
  Object.assign(ANNOTATOR_HEADERS, await makeAuthHeaders('user-ath', 'ANNOTATOR'));
  Object.assign(ADMIN_HEADERS, await makeAuthHeaders('user-admin', 'ADMIN'));
});

describe('PATCH /api/matches/[id]/state — lifecycle', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('deve permitir ADMIN acessar estado de partida (ADMIN >= ANNOTATOR)', async () => {
    mockPrisma.match.findFirst.mockResolvedValue(null);
    const res = await callPatchState(makeStateReq({ state: 'IN_PROGRESS' }, ADMIN_HEADERS));
    expect(res.status).toBe(404);
  });

  it('deve retornar 404 se partida não existe', async () => {
    mockPrisma.match.findFirst.mockResolvedValue(null);
    const res = await callPatchState(makeStateReq({ state: 'IN_PROGRESS' }, ANNOTATOR_HEADERS));
    expect(res.status).toBe(404);
  });

  it('deve iniciar partida com IN_PROGRESS', async () => {
    mockPrisma.match.findFirst.mockResolvedValue(makeMatchFixture());
    mockPrisma.match.update.mockResolvedValue({
      id: 'match-1',
      state: 'IN_PROGRESS',
      startedAt: new Date(),
    });
    const res = await callPatchState(makeStateReq({ state: 'IN_PROGRESS' }, ANNOTATOR_HEADERS));
    expect(res.status).toBe(200);
    expect(mockPrisma.match.update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          state: 'IN_PROGRESS',
          startedAt: expect.any(Date),
        }),
      })
    );
  });

  it('deve aceitar payload de início com doublesSetup null (partida de simples ou agendada)', async () => {
    mockPrisma.match.findFirst.mockResolvedValue(makeMatchFixture({ initialServerId: undefined }));
    mockPrisma.match.update.mockResolvedValue({
      id: 'match-1',
      state: 'IN_PROGRESS',
      initialServerId: 'p1',
      startedAt: new Date(),
    });
    const req = makeStateReq(
      { state: 'IN_PROGRESS', initialServerId: 'p1', doublesSetup: null },
      ANNOTATOR_HEADERS
    );
    const res = await callPatchState(req);
    expect(res.status).toBe(200);
  });

  it('deve finalizar partida quando motor indica finished', async () => {
    const scoreState = {
      isFinished: true,
      winner: 'player1',
      sets: [{ player1: 6, player2: 4, isTiebreak: false }],
      currentGame: { player1: 0, player2: 0 },
      server: 'player1',
    };
    mockPrisma.match.findFirst.mockResolvedValue(makeMatchFixture({ state: 'IN_PROGRESS', scoreState }));
    mockPrisma.match.update.mockResolvedValue({
      id: 'match-1',
      state: 'FINISHED',
      finishedAt: new Date(),
    });
    const res = await callPatchState(makeStateReq({ state: 'FINISHED' }, ANNOTATOR_HEADERS));
    expect(res.status).toBe(200);
    expect(mockPrisma.match.update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          state: 'FINISHED',
          finishedAt: expect.any(Date),
        }),
      })
    );
  });
});
