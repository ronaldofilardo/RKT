jest.mock('@/lib/session-version.logic', () => ({
  isSessionCurrent: jest.fn().mockResolvedValue(true),
  invalidateSessionCache: jest.fn(),
}));
jest.mock('@/lib/prisma', () => jest.requireActual('./stateRouteTestKit').makePrismaMock());
jest.mock('@/core/scoring/engine', () => jest.requireActual('./stateRouteTestKit').makeScoringEngineMock());
jest.mock('@/services/accessService', () => jest.requireActual('./stateRouteTestKit').makeAccessServiceMock());

import { prisma } from '@/lib/prisma';
import { makeAuthHeaders } from '@/test-helpers/auth';
import {
  callPatchState,
  makeEmptyBodyStateReq,
  makeMatchFixture,
  makeStateReq,
} from './stateRouteTestKit';

const mockPrisma = prisma as any;
const ANNOTATOR_HEADERS: Record<string, string> = {};

beforeAll(async () => {
  Object.assign(ANNOTATOR_HEADERS, await makeAuthHeaders('user-ath', 'ANNOTATOR'));
});

describe('PATCH /api/matches/[id]/state — validation and errors', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('deve retornar 422 se tentar finalizar sem scoreState', async () => {
    mockPrisma.match.findFirst.mockResolvedValue(
      makeMatchFixture({ state: 'IN_PROGRESS', scoreState: null })
    );
    const res = await callPatchState(makeStateReq({ state: 'FINISHED' }, ANNOTATOR_HEADERS));
    expect(res.status).toBe(422);
    const data = await res.json();
    expect(data.error).toContain('CANNOT_FINISH');
  });

  it('deve persistir scoreState ao transitar para IN_PROGRESS', async () => {
    const scoreState = {
      sets: [],
      currentGame: { player1: 15, player2: 0 },
      server: 'player1',
      isFinished: false,
      winner: null,
    };
    mockPrisma.match.findFirst.mockResolvedValue(makeMatchFixture());
    mockPrisma.match.update.mockResolvedValue({
      id: 'match-1',
      state: 'IN_PROGRESS',
      scoreState,
    });
    const res = await callPatchState(
      makeStateReq({ state: 'IN_PROGRESS', scoreState }, ANNOTATOR_HEADERS)
    );
    expect(res.status).toBe(200);
    expect(mockPrisma.match.update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          state: 'IN_PROGRESS',
          scoreState,
        }),
      })
    );
  });

  it('deve retornar 400 para payload inválido', async () => {
    const res = await callPatchState(makeStateReq({ invalid: 'payload' }, ANNOTATOR_HEADERS));
    expect(res.status).toBe(400);
  });

  it('deve retornar 400 quando o body for vazio ou inválido (sem lançar 500)', async () => {
    const res = await callPatchState(makeEmptyBodyStateReq(ANNOTATOR_HEADERS));
    expect(res.status).toBe(400);
    const data = await res.json();
    expect(data.error).toBe('VALIDATION_ERROR');
  });

  it('deve retornar 500 quando ocorre erro inesperado', async () => {
    mockPrisma.match.findFirst.mockRejectedValue(new Error('Unexpected DB error'));
    const res = await callPatchState(makeStateReq({ state: 'IN_PROGRESS' }, ANNOTATOR_HEADERS));
    expect(res.status).toBe(500);
    const data = await res.json();
    expect(data.error).toBe('INTERNAL_ERROR');
  });
});
