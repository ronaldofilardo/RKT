jest.mock('@/lib/session-version.logic', () => ({ isSessionCurrent: jest.fn().mockResolvedValue(true), invalidateSessionCache: jest.fn() }));
jest.mock('@/lib/prisma', () => {
  const matchUpdate = jest.fn();
  return {
    prisma: {
      match: {
        findFirst: jest.fn(),
        findUnique: jest.fn(),
        update: matchUpdate,
      },
      matchScoreEdit: { create: jest.fn() },
      $transaction: jest.fn((operation: unknown) =>
        typeof operation === 'function'
          ? operation({ match: { update: matchUpdate }, matchScoreEdit: { create: jest.fn() } })
          : Promise.all(operation as Promise<unknown>[])
      ),
    },
  };
});

jest.mock('@/core/scoring/engine', () => ({
  ScoringEngine: {
    fromSerialized: jest.fn().mockImplementation(function(this: any, config: any, serialized: any) {
      const mockEngine = {
        isFinished: jest.fn().mockReturnValue(true),
        getState: jest.fn().mockReturnValue({
          sets: [{ player1: 6, player2: 4, isTiebreak: false }],
          currentGame: { player1: 0, player2: 0 },
          server: 'player1',
          isFinished: true,
          winner: 'player1',
        }),
      };
      return mockEngine;
    }),
  },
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

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { makeAuthHeaders } from '@/test-helpers/auth';

const mockPrisma = prisma as any;

function makeStateReq(body: any, authHeaders: Record<string, string> = {}) {
  return new NextRequest('http://localhost:3000/api/matches/match-1/state', {
    method: 'PATCH',
    body: JSON.stringify(body),
    headers: { 'Content-Type': 'application/json', ...authHeaders },
  });
}

const ANNOTATOR_HEADERS: Record<string, string> = {};
const ADMIN_HEADERS: Record<string, string> = {};

beforeAll(async () => {
  Object.assign(ANNOTATOR_HEADERS, await makeAuthHeaders('user-ath', 'ANNOTATOR'));
  Object.assign(ADMIN_HEADERS, await makeAuthHeaders('user-admin', 'ADMIN'));
});

describe('PATCH /api/matches/[id]/state', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('deve permitir ADMIN acessar estado de partida (ADMIN >= ANNOTATOR)', async () => {
    // ADMIN tem privileges >= ANNOTATOR, portanto passa na verificação de role
    mockPrisma.match.findFirst.mockResolvedValue(null);

    const req = makeStateReq({ state: 'IN_PROGRESS' }, ADMIN_HEADERS);

    const mod = await import('@/app/api/matches/[id]/state/route');
    const PATCH = mod.PATCH;

    const res = await PATCH(req, { params: Promise.resolve({ id: 'match-1' }) });
    // Passa role check mas partida não existe → 404
    expect(res.status).toBe(404);
  });

  it('deve retornar 404 se partida não existe', async () => {
    mockPrisma.match.findFirst.mockResolvedValue(null);

    const req = makeStateReq({ state: 'IN_PROGRESS' }, ANNOTATOR_HEADERS);

    const mod = await import('@/app/api/matches/[id]/state/route');
    const PATCH = mod.PATCH;

    const res = await PATCH(req, { params: Promise.resolve({ id: 'match-1' }) });
    expect(res.status).toBe(404);
  });

  it('deve iniciar partida com IN_PROGRESS', async () => {
    mockPrisma.match.findFirst.mockResolvedValue({
      id: 'match-1',
      state: 'SCHEDULED',
      format: 'BEST_OF_3',
      player1Id: 'p1',
      player2Id: 'p2',
      createdByUserId: 'user-ath',
      isTemplate: false,
      initialServerId: 'p1',
    } as any);

    mockPrisma.match.update.mockResolvedValue({
      id: 'match-1',
      state: 'IN_PROGRESS',
      startedAt: new Date(),
    } as any);

    const req = makeStateReq({ state: 'IN_PROGRESS' }, ANNOTATOR_HEADERS);

    const mod = await import('@/app/api/matches/[id]/state/route');
    const PATCH = mod.PATCH;

    const res = await PATCH(req, { params: Promise.resolve({ id: 'match-1' }) });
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
    mockPrisma.match.findFirst.mockResolvedValue({
      id: 'match-1',
      state: 'SCHEDULED',
      format: 'BEST_OF_3',
      player1Id: 'p1',
      player2Id: 'p2',
      createdByUserId: 'user-ath',
      isTemplate: false,
    } as any);

    mockPrisma.match.update.mockResolvedValue({
      id: 'match-1',
      state: 'IN_PROGRESS',
      initialServerId: 'p1',
      startedAt: new Date(),
    } as any);

    const req = makeStateReq(
      { state: 'IN_PROGRESS', initialServerId: 'p1', doublesSetup: null },
      ANNOTATOR_HEADERS
    );

    const mod = await import('@/app/api/matches/[id]/state/route');
    const PATCH = mod.PATCH;

    const res = await PATCH(req, { params: Promise.resolve({ id: 'match-1' }) });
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

    mockPrisma.match.findFirst.mockResolvedValue({
      id: 'match-1',
      state: 'IN_PROGRESS',
      format: 'BEST_OF_3',
      player1Id: 'p1',
      player2Id: 'p2',
      createdByUserId: 'user-ath',
      isTemplate: false,
      initialServerId: 'p1',
      scoreState,
    } as any);

    mockPrisma.match.update.mockResolvedValue({
      id: 'match-1',
      state: 'FINISHED',
      finishedAt: new Date(),
    } as any);

    const req = makeStateReq({ state: 'FINISHED' }, ANNOTATOR_HEADERS);

    const mod = await import('@/app/api/matches/[id]/state/route');
    const PATCH = mod.PATCH;

    const res = await PATCH(req, { params: Promise.resolve({ id: 'match-1' }) });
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

  it('deve retornar 422 se tentar finalizar sem scoreState', async () => {
    mockPrisma.match.findFirst.mockResolvedValue({
      id: 'match-1',
      state: 'IN_PROGRESS',
      format: 'BEST_OF_3',
      player1Id: 'p1',
      player2Id: 'p2',
      createdByUserId: 'user-ath',
      isTemplate: false,
      initialServerId: 'p1',
      scoreState: null,
    } as any);

    const req = makeStateReq({ state: 'FINISHED' }, ANNOTATOR_HEADERS);

    const mod = await import('@/app/api/matches/[id]/state/route');
    const PATCH = mod.PATCH;

    const res = await PATCH(req, { params: Promise.resolve({ id: 'match-1' }) });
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

    mockPrisma.match.findFirst.mockResolvedValue({
      id: 'match-1',
      state: 'SCHEDULED',
      format: 'BEST_OF_3',
      player1Id: 'p1',
      player2Id: 'p2',
      createdByUserId: 'user-ath',
      isTemplate: false,
      initialServerId: 'p1',
    } as any);

    mockPrisma.match.update.mockResolvedValue({
      id: 'match-1',
      state: 'IN_PROGRESS',
      scoreState,
    } as any);

    const req = makeStateReq({ state: 'IN_PROGRESS', scoreState }, ANNOTATOR_HEADERS);

    const mod = await import('@/app/api/matches/[id]/state/route');
    const PATCH = mod.PATCH;

    const res = await PATCH(req, { params: Promise.resolve({ id: 'match-1' }) });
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
    const req = makeStateReq({ invalid: 'payload' }, ANNOTATOR_HEADERS);

    const mod = await import('@/app/api/matches/[id]/state/route');
    const PATCH = mod.PATCH;

    const res = await PATCH(req, { params: Promise.resolve({ id: 'match-1' }) });
    expect(res.status).toBe(400);
  });

  it('deve retornar 400 quando o body for vazio ou inválido (sem lançar 500)', async () => {
    const req = new NextRequest('http://localhost:3000/api/matches/match-1/state', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', ...ANNOTATOR_HEADERS },
    });

    const mod = await import('@/app/api/matches/[id]/state/route');
    const PATCH = mod.PATCH;

    const res = await PATCH(req, { params: Promise.resolve({ id: 'match-1' }) });
    expect(res.status).toBe(400);
    const data = await res.json();
    expect(data.error).toBe('VALIDATION_ERROR');
  });

  it('deve retornar 500 quando ocorre erro inesperado', async () => {
    mockPrisma.match.findFirst.mockRejectedValue(new Error('Unexpected DB error'));

    const req = makeStateReq({ state: 'IN_PROGRESS' }, ANNOTATOR_HEADERS);

    const mod = await import('@/app/api/matches/[id]/state/route');
    const PATCH = mod.PATCH;

    const res = await PATCH(req, { params: Promise.resolve({ id: 'match-1' }) });
    expect(res.status).toBe(500);
    const data = await res.json();
    expect(data.error).toBe('INTERNAL_ERROR');
  });
});
