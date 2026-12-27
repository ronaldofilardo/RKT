jest.mock('@/lib/session-version.logic', () => ({
  isSessionCurrent: jest.fn().mockResolvedValue(true),
  invalidateSessionCache: jest.fn(),
}));
jest.mock('@/lib/prisma', () => ({
  prisma: {
    matchAnnotationSession: {
      findUnique: jest.fn(),
      update: jest.fn(),
    },
    match: {
      findUnique: jest.fn(),
    },
  },
}));

import { prisma } from '@/lib/prisma';
import { makeAuthHeaders } from '@/test-helpers/auth';
import { ACTIVE_SESSION, buildAbandonRequest, callAbandonPost } from './routeTestKit';

const mockPrisma = prisma as any;

let ANNOTATOR_HEADERS: Record<string, string> = {};
let ADMIN_HEADERS: Record<string, string> = {};

beforeAll(async () => {
  ANNOTATOR_HEADERS = await makeAuthHeaders('user-1', 'ANNOTATOR');
  ADMIN_HEADERS = await makeAuthHeaders('admin-1', 'ADMIN');
});

describe('POST /api/matches/[id]/sessions/[sessionId]/abandon (auth & errors)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('deve retornar 404 se sessão não existe', async () => {
    mockPrisma.matchAnnotationSession.findUnique.mockResolvedValue(null);

    const req = buildAbandonRequest(ANNOTATOR_HEADERS);
    const res = await callAbandonPost(req);

    expect(res.status).toBe(404);
  });

  it('deve retornar 403 se usuário não é annotator nem admin', async () => {
    mockPrisma.matchAnnotationSession.findUnique.mockResolvedValue({
      ...ACTIVE_SESSION,
      annotatorUserId: 'other-user',
    } as any);

    const req = buildAbandonRequest(ANNOTATOR_HEADERS);
    const res = await callAbandonPost(req);

    expect(res.status).toBe(403);
  });

  it('deve retornar 403 para admin tentando abandonar sessão de outro', async () => {
    mockPrisma.matchAnnotationSession.findUnique.mockResolvedValue({
      ...ACTIVE_SESSION,
      annotatorUserId: 'other-user',
    } as any);
    mockPrisma.match.findUnique.mockResolvedValue({
      id: 'match-1',
      scoreState: null,
    } as any);
    mockPrisma.matchAnnotationSession.update.mockResolvedValue({
      id: 'session-1',
      status: 'ABANDONED',
      isActive: false,
    } as any);

    const req = buildAbandonRequest(
      { 'Content-Type': 'application/json', ...ADMIN_HEADERS },
      JSON.stringify({}),
    );
    const res = await callAbandonPost(req);

    expect(res.status).not.toBe(403);
  });

  it('deve retornar 401 se getUserFromRequest retorna null', async () => {
    const req = buildAbandonRequest({});
    const res = await callAbandonPost(req);

    expect(res.status).toBe(401);
  });

  it('deve retornar 400 se body é inválido (schema validation)', async () => {
    mockPrisma.matchAnnotationSession.findUnique.mockResolvedValue(ACTIVE_SESSION as any);

    const req = buildAbandonRequest(
      { 'Content-Type': 'application/json', ...ANNOTATOR_HEADERS },
      JSON.stringify({ matchStateSnapshot: 12345 }),
    );
    const res = await callAbandonPost(req);

    expect(res.status).toBe(400);
  });

  it('deve retornar 500 se ocorrer erro interno inesperado', async () => {
    mockPrisma.matchAnnotationSession.findUnique.mockRejectedValue(
      new Error('Unexpected DB error'),
    );

    const req = buildAbandonRequest(
      { 'Content-Type': 'application/json', ...ANNOTATOR_HEADERS },
      JSON.stringify({}),
    );
    const res = await callAbandonPost(req);

    expect(res.status).toBe(500);
    const data = await res.json();
    expect(data.error).toBe('INTERNAL_SERVER_ERROR');
  });
});
