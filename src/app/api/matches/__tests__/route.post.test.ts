jest.mock('@/lib/session-version.logic', () => ({
  isSessionCurrent: jest.fn().mockResolvedValue(true),
  invalidateSessionCache: jest.fn(),
}));
jest.mock('@/lib/prisma', () => jest.requireActual('./matchesRouteUnitTestKit').createPrismaMockModule());
jest.mock('@/services/matchSuggestionService', () => ({ findDuplicateMatch: jest.fn() }));
jest.mock('@/services/match-duplicate.service', () => ({ findDuplicateMatch: jest.fn() }));

import { prisma } from '@/lib/prisma';
import { findDuplicateMatch } from '@/services/match-duplicate.service';
import { makeAuthHeaders } from '@/test-helpers/auth';
import { buildPostMatchRequest, MATCH_BASE_CREATED } from './matchesRouteUnitTestKit';

const mockPrisma = prisma as any;
const txMock = mockPrisma.__txMock;
const mockFindDuplicateMatch = findDuplicateMatch as jest.MockedFunction<typeof findDuplicateMatch>;

let ANNOTATOR_HEADERS: Record<string, string> = {};

beforeAll(async () => {
  ANNOTATOR_HEADERS = await makeAuthHeaders('user-ath', 'ANNOTATOR');
});

describe('POST /api/matches', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('deve criar partida com dados válidos', async () => {
    mockFindDuplicateMatch.mockResolvedValue(null);
    txMock.match.create.mockResolvedValue(MATCH_BASE_CREATED);
    const req = buildPostMatchRequest(
      { player1Id: 'player-1', player2Id: 'player-2', format: 'BEST_OF_3', sportType: 'TENNIS' },
      ANNOTATOR_HEADERS
    );
    const { POST } = await import('@/app/api/matches/route');
    const res = await POST(req);
    const data = await res.json();
    expect(res.status).toBe(201);
    expect(data.data.format).toBe('BEST_OF_3');
    expect(txMock.match.create).toHaveBeenCalled();
  });

  it('deve criar partida com category ADULTO', async () => {
    mockFindDuplicateMatch.mockResolvedValue(null);
    txMock.match.create.mockResolvedValue({ ...MATCH_BASE_CREATED, category: 'ADULTO' });
    const req = buildPostMatchRequest(
      { player1Id: 'player-1', player2Id: 'player-2', format: 'BEST_OF_3', sportType: 'TENNIS', category: 'ADULTO' },
      ANNOTATOR_HEADERS
    );
    const { POST } = await import('@/app/api/matches/route');
    const res = await POST(req);
    const data = await res.json();
    expect(res.status).toBe(201);
    expect(data.data.category).toBe('ADULTO');
    expect(txMock.match.create).toHaveBeenCalledWith(
      expect.objectContaining({ data: expect.objectContaining({ category: 'ADULTO' }) })
    );
  });

  it('deve validar schema com category', async () => {
    mockFindDuplicateMatch.mockResolvedValue(null);
    txMock.match.create.mockResolvedValue({ ...MATCH_BASE_CREATED, category: 'INFANTIL' });
    const req = buildPostMatchRequest(
      { player1Id: 'player-1', player2Id: 'player-2', format: 'BEST_OF_3', sportType: 'TENNIS', category: 'INFANTIL' },
      ANNOTATOR_HEADERS
    );
    const { POST } = await import('@/app/api/matches/route');
    const res = await POST(req);
    expect(res.status).toBe(201);
  });

  it('deve retornar 409 se findDuplicateMatch encontrar duplicata sem force', async () => {
    mockFindDuplicateMatch.mockResolvedValue({ id: 'dup-match', player1: { name: 'P1' }, player2: { name: 'P2' } } as any);
    txMock.match.create.mockResolvedValue({ id: 'new' } as any);
    const req = buildPostMatchRequest(
      { player1Id: 'player-1', player2Id: 'player-2', format: 'BEST_OF_3', scheduledAt: '2025-01-01T10:00:00Z' },
      ANNOTATOR_HEADERS
    );
    const { POST } = await import('@/app/api/matches/route');
    const res = await POST(req);
    const data = await res.json();
    expect(res.status).toBe(409);
    expect(data.error).toBe('CONFLICT');
    expect(data.details.id).toBe('dup-match');
  });

  it('deve ignorar duplicata quando force=true', async () => {
    mockFindDuplicateMatch.mockResolvedValue({ id: 'dup-match', player1: { name: 'P1' }, player2: { name: 'P2' } } as any);
    mockPrisma.match.create.mockResolvedValue({ id: 'forced-match' } as any);
    const req = buildPostMatchRequest(
      { player1Id: 'player-1', player2Id: 'player-2', format: 'BEST_OF_3', scheduledAt: '2025-01-01T10:00:00Z', force: true },
      ANNOTATOR_HEADERS
    );
    const { POST } = await import('@/app/api/matches/route');
    const res = await POST(req);
    expect(res.status).toBe(201);
    expect(mockFindDuplicateMatch).not.toHaveBeenCalled();
  });

  it('deve retornar 500 se ocorrer erro interno no POST', async () => {
    mockFindDuplicateMatch.mockResolvedValue(null);
    txMock.match.create.mockRejectedValue(new Error('DB Error'));
    const req = buildPostMatchRequest(
      { player1Id: 'player-1', player2Id: 'player-2', format: 'BEST_OF_3' },
      ANNOTATOR_HEADERS
    );
    const { POST } = await import('@/app/api/matches/route');
    const res = await POST(req);
    expect(res.status).toBe(500);
  });
});
