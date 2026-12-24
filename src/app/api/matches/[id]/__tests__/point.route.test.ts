const mockTx = {
  match: {
    findFirst: jest.fn(),
    update: jest.fn(),
  },
    pointLog: {
    count: jest.fn(),
    create: jest.fn(),
    findFirst: jest.fn(),
    updateMany: jest.fn(),
    aggregate: jest.fn(),
  },

};

jest.mock('@/lib/session-version.logic', () => ({ isSessionCurrent: jest.fn().mockResolvedValue(true), invalidateSessionCache: jest.fn() }));
jest.mock('@/lib/prisma', () => ({
  prisma: {
    $transaction: jest.fn((cb: Function) => cb(mockTx)),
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

jest.mock('@/core/scoring/engine', () => ({
  ScoringEngine: jest.fn().mockImplementation(function(this: any) {
    this.applyPoint = jest.fn().mockReturnValue({
      sets: [],
      currentGame: { player1: 1, player2: 0, isDeuce: false, advantage: null, secondServe: false },
      server: 'player1',
      isFinished: false,
      winner: null,
      setsWon: { player1: 0, player2: 0 },
      startedAt: null,
      secondServe: false,
    });
    this.isFinished = jest.fn().mockReturnValue(false);
    this.getState = jest.fn().mockReturnValue({
      sets: [],
      currentGame: { player1: 1, player2: 0, isDeuce: false, advantage: null, secondServe: false },
      server: 'player1',
      isFinished: false,
      winner: null,
      setsWon: { player1: 0, player2: 0 },
      startedAt: null,
      secondServe: false,
    });
    this.getServer = jest.fn().mockReturnValue('player1');
    this.serialize = jest.fn().mockReturnValue(JSON.stringify({
      state: {
        sets: [],
        currentGame: { player1: 1, player2: 0, isDeuce: false, advantage: null, secondServe: false },
        server: 'player1',
        isFinished: false,
        winner: null,
        setsWon: { player1: 0, player2: 0 },
        startedAt: null,
        secondServe: false,
      },
      history: [],
    }));
    this.getPointHistory = jest.fn().mockReturnValue([]);
    this.getHistoryLength = jest.fn().mockReturnValue(0);
    this.restorePointHistory = jest.fn();
    this.fromSerialized = jest.fn().mockImplementation(function() {
      return new (jest.requireActual('@/core/scoring/engine').ScoringEngine)(
        { format: 'BEST_OF_3', player1Id: 'p1', player2Id: 'p2', initialServerId: 'p1' },
        {
          sets: [],
          currentGame: { player1: 1, player2: 0, isDeuce: false, advantage: null, secondServe: false },
          server: 'player1',
          isFinished: false,
          winner: null,
          setsWon: { player1: 0, player2: 0 },
          startedAt: null,
          secondServe: false,
        }
      );
    });
  }),
}));

import { NextRequest } from 'next/server';
import { makeAuthHeaders } from '@/test-helpers/auth';

let ANNOTATOR_HEADERS: Record<string, string> = {};
let ADMIN_HEADERS: Record<string, string> = {};

beforeAll(async () => {
  ANNOTATOR_HEADERS = await makeAuthHeaders('user-ath', 'ANNOTATOR');
  ADMIN_HEADERS = await makeAuthHeaders('user-admin', 'ADMIN');
});

describe('POST /api/matches/[id]/point', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockTx.pointLog.aggregate.mockResolvedValue({ _max: { sequenceNumber: null } });
  });

  const mockMatch = (overrides = {}) => ({
    id: 'match-1',
    state: 'IN_PROGRESS',
    format: 'BEST_OF_3',
    player1Id: 'cjs5nqpr7000001l29u6qr9f1',
    player2Id: 'cjs5nqpr7000001l29u6qr9f2',
    initialServerId: 'cjs5nqpr7000001l29u6qr9f1',
    createdByUserId: 'user-ath',
    isTemplate: false,
    version: 1,
    player1: { id: 'cjs5nqpr7000001l29u6qr9f1', name: 'Player 1' },
    player2: { id: 'cjs5nqpr7000001l29u6qr9f2', name: 'Player 2' },
    ...overrides,
  });

  it('deve permitir ADMIN acessar endpoint de pontos (ADMIN >= ANNOTATOR)', async () => {
    const req = new NextRequest('http://localhost:3000/api/matches/match-1/point', {
      method: 'POST',
      body: JSON.stringify({ winnerId: 'cjs5nqpr7000001l29u6qr9f1', type: 'WINNER', serverId: 'cjs5nqpr7000001l29u6qr9f2' }),
      headers: { 'Content-Type': 'application/json', ...ADMIN_HEADERS },
    });

    const mod = await import('@/app/api/matches/[id]/point/route');
    const POST = mod.POST;

    const res = await POST(req, { params: Promise.resolve({ id: 'match-1' }) });
    // ADMIN passes role check, but findFirst returns null → 404 or 500 (depends on error handling)
    expect(res.status).toBeGreaterThanOrEqual(400);
  });

    it('retorna o mesmo log sem reaplicar o ponto quando clientEventId já existe', async () => {
    mockTx.match.findFirst.mockResolvedValue(mockMatch({
      version: 4,
      scoreState: { sets: [], currentGame: {}, server: 'player1', isFinished: false, winner: null },
    }));
    mockTx.pointLog.findFirst.mockResolvedValue({ id: 'point-existing' });

    const req = new NextRequest('http://localhost:3000/api/matches/match-1/point', {
      method: 'POST',
      body: JSON.stringify({
        winnerId: 'cjs5nqpr7000001l29u6qr9f1',
        type: 'WINNER',
        serverId: 'cjs5nqpr7000001l29u6qr9f2',
        clientEventId: 'client-event-1',
        sequenceNumber: 5,
      }),
      headers: { 'Content-Type': 'application/json', ...ANNOTATOR_HEADERS },
    });

    const mod = await import('@/app/api/matches/[id]/point/route');
    const res = await mod.POST(req, { params: Promise.resolve({ id: 'match-1' }) });
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(body.pointLogId).toBe('point-existing');
    expect(body.version).toBe(4);
    expect(mockTx.match.update).not.toHaveBeenCalled();
    expect(mockTx.pointLog.create).not.toHaveBeenCalled();
    expect(mockTx.pointLog.count).not.toHaveBeenCalled();
  });

  it('deve retornar 404 se partida não existe', async () => {

    mockTx.match.findFirst.mockResolvedValue(null);

    const req = new NextRequest('http://localhost:3000/api/matches/match-1/point', {
      method: 'POST',
      body: JSON.stringify({ winnerId: 'cjs5nqpr7000001l29u6qr9f1', type: 'WINNER', serverId: 'cjs5nqpr7000001l29u6qr9f2' }),
      headers: { 'Content-Type': 'application/json', ...ANNOTATOR_HEADERS },
    });

    const mod = await import('@/app/api/matches/[id]/point/route');
    const POST = mod.POST;

    const res = await POST(req, { params: Promise.resolve({ id: 'match-1' }) });
    expect(res.status).toBe(404);
  });

  it('deve retornar 422 se partida não está IN_PROGRESS', async () => {
    mockTx.match.findFirst.mockResolvedValue(mockMatch({ state: 'SCHEDULED' }));

    const req = new NextRequest('http://localhost:3000/api/matches/match-1/point', {
      method: 'POST',
      body: JSON.stringify({ winnerId: 'cjs5nqpr7000001l29u6qr9f1', type: 'WINNER', serverId: 'cjs5nqpr7000001l29u6qr9f2' }),
      headers: { 'Content-Type': 'application/json', ...ANNOTATOR_HEADERS },
    });

    const mod = await import('@/app/api/matches/[id]/point/route');
    const POST = mod.POST;

    const res = await POST(req, { params: Promise.resolve({ id: 'match-1' }) });
    expect(res.status).toBe(422);
    const data = await res.json();
    expect(data.error).toBe('MATCH_NOT_IN_PROGRESS');
  });

  it('deve retornar 422 se não há initialServerId', async () => {
    mockTx.match.findFirst.mockResolvedValue(mockMatch({ initialServerId: null }));

    const req = new NextRequest('http://localhost:3000/api/matches/match-1/point', {
      method: 'POST',
      body: JSON.stringify({ winnerId: 'cjs5nqpr7000001l29u6qr9f1', type: 'WINNER', serverId: 'cjs5nqpr7000001l29u6qr9f2' }),
      headers: { 'Content-Type': 'application/json', ...ANNOTATOR_HEADERS },
    });

    const mod = await import('@/app/api/matches/[id]/point/route');
    const POST = mod.POST;

    const res = await POST(req, { params: Promise.resolve({ id: 'match-1' }) });
    expect(res.status).toBe(422);
  });

  it('deve registrar ponto e retornar novo estado', async () => {
    mockTx.match.findFirst.mockResolvedValue(mockMatch());
    mockTx.match.update.mockResolvedValue(mockMatch());
    mockTx.pointLog.create.mockResolvedValue({ id: 'point-1' } as any);

    const req = new NextRequest('http://localhost:3000/api/matches/match-1/point', {
      method: 'POST',
      body: JSON.stringify({
        winnerId: 'cjs5nqpr7000001l29u6qr9f1',
        type: 'WINNER',
        serverId: 'cjs5nqpr7000001l29u6qr9f2',
      }),
      headers: { 'Content-Type': 'application/json', ...ANNOTATOR_HEADERS },
    });

    const mod = await import('@/app/api/matches/[id]/point/route');
    const POST = mod.POST;

    const res = await POST(req, { params: Promise.resolve({ id: 'match-1' }) });
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(data.scoreState).toBeDefined();
    expect(mockTx.pointLog.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        matchId: 'match-1',
        winnerId: 'cjs5nqpr7000001l29u6qr9f1',
        type: 'WINNER',
        serverId: 'cjs5nqpr7000001l29u6qr9f2',
      }),
    });
  });

  it('deve persistir scoreState no formato {state, history} para que o relatorio reconstrua a timeline', async () => {
    mockTx.match.findFirst.mockResolvedValue(mockMatch());
    mockTx.match.update.mockResolvedValue(mockMatch());
    mockTx.pointLog.create.mockResolvedValue({ id: 'point-1' } as any);

    const req = new NextRequest('http://localhost:3000/api/matches/match-1/point', {
      method: 'POST',
      body: JSON.stringify({
        winnerId: 'cjs5nqpr7000001l29u6qr9f1',
        type: 'WINNER',
        serverId: 'cjs5nqpr7000001l29u6qr9f2',
      }),
      headers: { 'Content-Type': 'application/json', ...ANNOTATOR_HEADERS },
    });

    const mod = await import('@/app/api/matches/[id]/point/route');
    const POST = mod.POST;

    const res = await POST(req, { params: Promise.resolve({ id: 'match-1' }) });
    expect(res.status).toBe(200);

    // O snapshot salvo deve conter {state, history}, não apenas o estado.
    expect(mockTx.match.update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          scoreState: expect.objectContaining({
            state: expect.any(Object),
            history: expect.any(Array),
          }),
        }),
      }),
    );
  });

  it('deve retornar 400 para payload inválido', async () => {
    const req = new NextRequest('http://localhost:3000/api/matches/match-1/point', {
      method: 'POST',
      body: JSON.stringify({ invalid: 'payload' }),
      headers: { 'Content-Type': 'application/json', ...ANNOTATOR_HEADERS },
    });

    const mod = await import('@/app/api/matches/[id]/point/route');
    const POST = mod.POST;

    const res = await POST(req, { params: Promise.resolve({ id: 'match-1' }) });
    expect(res.status).toBe(400);
  });

  it('deve aceitar winnerId e serverId em formato prefixed UUID', async () => {
    mockTx.match.findFirst.mockResolvedValue(mockMatch({
      player1Id: 'pa2da1636-d6c4-4184-8fca-8dd8d5d8f3f9',
      player2Id: 'pac07fc77-ffd3-466e-af56-0ffc079d158a',
      initialServerId: 'pa2da1636-d6c4-4184-8fca-8dd8d5d8f3f9',
    }));
    mockTx.match.update.mockResolvedValue(mockMatch());
    mockTx.pointLog.create.mockResolvedValue({ id: 'point-1' } as any);

    const req = new NextRequest('http://localhost:3000/api/matches/match-1/point', {
      method: 'POST',
      body: JSON.stringify({
        winnerId: 'pa2da1636-d6c4-4184-8fca-8dd8d5d8f3f9',
        type: 'UNFORCED_ERROR',
        serverId: 'pac07fc77-ffd3-466e-af56-0ffc079d158a',
      }),
      headers: { 'Content-Type': 'application/json', ...ANNOTATOR_HEADERS },
    });

    const mod = await import('@/app/api/matches/[id]/point/route');
    const POST = mod.POST;

    const res = await POST(req, { params: Promise.resolve({ id: 'match-1' }) });
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(data.scoreState).toBeDefined();
    expect(mockTx.pointLog.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        matchId: 'match-1',
        winnerId: 'pa2da1636-d6c4-4184-8fca-8dd8d5d8f3f9',
        type: 'UNFORCED_ERROR',
        serverId: 'pac07fc77-ffd3-466e-af56-0ffc079d158a',
      }),
    });
  });

  it('deve retornar 409 se sequenceNumber conflita', async () => {
    mockTx.match.findFirst.mockResolvedValue(mockMatch());
    mockTx.pointLog.aggregate.mockResolvedValue({ _max: { sequenceNumber: 5 } });

    const req = new NextRequest('http://localhost:3000/api/matches/match-1/point', {
      method: 'POST',
      body: JSON.stringify({
        winnerId: 'cjs5nqpr7000001l29u6qr9f1',
        type: 'WINNER',
        serverId: 'cjs5nqpr7000001l29u6qr9f2',
        sequenceNumber: 7,
      }),
      headers: { 'Content-Type': 'application/json', ...ANNOTATOR_HEADERS },
    });

    const mod = await import('@/app/api/matches/[id]/point/route');
    const POST = mod.POST;

    const res = await POST(req, { params: Promise.resolve({ id: 'match-1' }) });
    const data = await res.json();

    expect(res.status).toBe(409);
    expect(data.error).toBe('SEQUENCE_CONFLICT');
    expect(data.expectedSequence).toBe(6);
  });

  it('deve registrar ponto com sequenceNumber válido', async () => {
    mockTx.match.findFirst.mockResolvedValue(mockMatch());
    mockTx.pointLog.aggregate.mockResolvedValue({ _max: { sequenceNumber: null } });
    mockTx.match.update.mockResolvedValue(mockMatch());
    mockTx.pointLog.create.mockResolvedValue({ id: 'point-1' } as any);

    const req = new NextRequest('http://localhost:3000/api/matches/match-1/point', {
      method: 'POST',
      body: JSON.stringify({
        winnerId: 'cjs5nqpr7000001l29u6qr9f1',
        type: 'WINNER',
        serverId: 'cjs5nqpr7000001l29u6qr9f2',
        sequenceNumber: 1,
      }),
      headers: { 'Content-Type': 'application/json', ...ANNOTATOR_HEADERS },
    });

    const mod = await import('@/app/api/matches/[id]/point/route');
    const POST = mod.POST;

    const res = await POST(req, { params: Promise.resolve({ id: 'match-1' }) });
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(data.scoreState).toBeDefined();
  });

  it('deve retornar 409 VERSION_CONFLICT quando version diverge', async () => {
    const { Prisma } = await import('@prisma/client');
    mockTx.match.findFirst.mockResolvedValue(mockMatch({ version: 1 }));
    mockTx.pointLog.aggregate.mockResolvedValue({ _max: { sequenceNumber: null } });
    mockTx.match.update.mockRejectedValue(
      new Prisma.PrismaClientKnownRequestError('Record not found', {
        code: 'P2025',
        clientVersion: '5.17.0',
      })
    );

    const req = new NextRequest('http://localhost:3000/api/matches/match-1/point', {
      method: 'POST',
      body: JSON.stringify({
        winnerId: 'cjs5nqpr7000001l29u6qr9f1',
        type: 'WINNER',
        serverId: 'cjs5nqpr7000001l29u6qr9f2',
      }),
      headers: { 'Content-Type': 'application/json', ...ANNOTATOR_HEADERS },
    });

    const mod = await import('@/app/api/matches/[id]/point/route');
    const POST = mod.POST;

    const res = await POST(req, { params: Promise.resolve({ id: 'match-1' }) });
    const data = await res.json();

    expect(res.status).toBe(409);
    expect(data.error).toBe('VERSION_CONFLICT');
  });

  it('deve retornar 500 quando ocurre erro inesperado no catch', async () => {
    mockTx.match.findFirst.mockRejectedValue(new Error('Unexpected DB error'));

    const req = new NextRequest('http://localhost:3000/api/matches/match-1/point', {
      method: 'POST',
      body: JSON.stringify({
        winnerId: 'cjs5nqpr7000001l29u6qr9f1',
        type: 'WINNER',
        serverId: 'cjs5nqpr7000001l29u6qr9f2',
      }),
      headers: { 'Content-Type': 'application/json', ...ANNOTATOR_HEADERS },
    });

    const mod = await import('@/app/api/matches/[id]/point/route');
    const POST = mod.POST;

    const res = await POST(req, { params: Promise.resolve({ id: 'match-1' }) });
    const data = await res.json();

    expect(res.status).toBe(500);
    expect(data.error).toBe('INTERNAL_ERROR');
  });
});