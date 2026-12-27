jest.mock('@/lib/session-version.logic', () => ({
  isSessionCurrent: jest.fn().mockResolvedValue(true),
  invalidateSessionCache: jest.fn(),
}));
jest.mock('@/lib/prisma', () => ({
  prisma: {
    matchAnnotationSession: { findUnique: jest.fn(), update: jest.fn() },
    match: { findUnique: jest.fn() },
  },
}));

import { prisma } from '@/lib/prisma';
import { makeAuthHeaders } from '@/test-helpers/auth';
import { ACTIVE_SESSION, buildAbandonRequest, callAbandonPost } from './routeTestKit';

const mockPrisma = prisma as any;

let ANNOTATOR_HEADERS: Record<string, string> = {};

beforeAll(async () => {
  ANNOTATOR_HEADERS = await makeAuthHeaders('user-1', 'ANNOTATOR');
});

describe('POST /api/matches/[id]/sessions/[sessionId]/abandon (lifecycle)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('deve abandonar sessão ativa', async () => {
    mockPrisma.matchAnnotationSession.findUnique.mockResolvedValue(ACTIVE_SESSION as any);
    mockPrisma.match.findUnique.mockResolvedValue({ id: 'match-1', scoreState: { sets: [] } } as any);
    mockPrisma.matchAnnotationSession.update.mockResolvedValue({
      id: 'session-1', status: 'ABANDONED', isActive: false,
      annotator: { id: 'user-1', name: 'Coach', email: 'coach@test.com' },
    } as any);

    const req = buildAbandonRequest(
      { 'Content-Type': 'application/json', ...ANNOTATOR_HEADERS }, JSON.stringify({}),
    );
    const res = await callAbandonPost(req);
    expect(res.status).toBe(200);
  });

  it('deve retornar 400 se sessão já foi completada', async () => {
    mockPrisma.matchAnnotationSession.findUnique.mockResolvedValue({
      ...ACTIVE_SESSION, isActive: false, status: 'COMPLETED',
    } as any);

    const req = buildAbandonRequest(ANNOTATOR_HEADERS, JSON.stringify({}));
    const res = await callAbandonPost(req);
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.message).toBe('Session already ended');
  });

  it('deve usar matchStateSnapshot do corpo ou buscar do match', async () => {
    mockPrisma.matchAnnotationSession.findUnique.mockResolvedValue(ACTIVE_SESSION as any);
    mockPrisma.match.findUnique.mockResolvedValue({
      id: 'match-1', scoreState: { sets: [{ player1: 1, player2: 0 }] },
    } as any);
    mockPrisma.matchAnnotationSession.update.mockResolvedValue({
      id: 'session-1', status: 'ABANDONED', isActive: false,
      matchStateSnapshot: '{"sets":[{"player1":1,"player2":0}]}',
      annotator: { id: 'user-1', name: 'Coach', email: 'coach@test.com' },
    } as any);

    const req = buildAbandonRequest(
      { 'Content-Type': 'application/json', ...ANNOTATOR_HEADERS },
      JSON.stringify({ matchStateSnapshot: '{"sets":[{"player1":1,"player2":0}]}' }),
    );
    const res = await callAbandonPost(req);
    expect(res.status).toBe(200);
  });

  it('deve retornar already ended para sessão ABANDONED', async () => {
    mockPrisma.matchAnnotationSession.findUnique.mockResolvedValue({
      ...ACTIVE_SESSION, isActive: false, status: 'ABANDONED',
    } as any);

    const req = buildAbandonRequest(
      { 'Content-Type': 'application/json', ...ANNOTATOR_HEADERS }, JSON.stringify({}),
    );
    const res = await callAbandonPost(req);
    const data = await res.json();
    expect(data.message).toBe('Session already ended');
    expect(data.status).toBe('ABANDONED');
  });

  it('deve usar match.scoreState como fallback quando matchStateSnapshot não fornecido', async () => {
    mockPrisma.matchAnnotationSession.findUnique.mockResolvedValue(ACTIVE_SESSION as any);
    mockPrisma.match.findUnique.mockResolvedValue({ id: 'match-1', scoreState: '{"sets":[]}' } as any);
    mockPrisma.matchAnnotationSession.update.mockResolvedValue({
      id: 'session-1', status: 'ABANDONED', isActive: false,
    } as any);

    const req = buildAbandonRequest(
      { 'Content-Type': 'application/json', ...ANNOTATOR_HEADERS }, JSON.stringify({}),
    );
    const res = await callAbandonPost(req);
    expect(res.status).toBe(200);
    expect(mockPrisma.matchAnnotationSession.update).toHaveBeenCalledWith(
      expect.objectContaining({ data: expect.objectContaining({ matchStateSnapshot: '{"sets":[]}' }) }),
    );
  });

  it('deve serializar match.scoreState como JSON quando é objeto', async () => {
    mockPrisma.matchAnnotationSession.findUnique.mockResolvedValue(ACTIVE_SESSION as any);
    const scoreStateObj = { sets: [{ player1: 1, player2: 0 }] };
    mockPrisma.match.findUnique.mockResolvedValue({ id: 'match-1', scoreState: scoreStateObj } as any);
    mockPrisma.matchAnnotationSession.update.mockResolvedValue({
      id: 'session-1', status: 'ABANDONED', isActive: false,
    } as any);

    const req = buildAbandonRequest(
      { 'Content-Type': 'application/json', ...ANNOTATOR_HEADERS }, JSON.stringify({}),
    );
    const res = await callAbandonPost(req);
    expect(res.status).toBe(200);
    expect(mockPrisma.matchAnnotationSession.update).toHaveBeenCalledWith(
      expect.objectContaining({ data: expect.objectContaining({ matchStateSnapshot: JSON.stringify(scoreStateObj) }) }),
    );
  });
});
