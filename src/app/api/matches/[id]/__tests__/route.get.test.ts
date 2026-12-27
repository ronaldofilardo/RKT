import { GET } from '@/app/api/matches/[id]/route';
import { prisma } from '@/lib/prisma';
import { createToken } from '@tests/helpers/auth';
import {
  baseMatchParams,
  buildAuthRequest,
  buildFullMatchFixture,
  buildMatchRequest,
  buildMinimalMatchFixture,
} from './routeTestKit';

jest.mock('@/lib/session-version.logic', () => ({
  isSessionCurrent: jest.fn().mockResolvedValue(true),
  invalidateSessionCache: jest.fn(),
}));
jest.mock('@/lib/prisma', () => require('./routeTestKit').createPrismaMockModule());
jest.mock('@/services/matchService', () => ({
  deleteMatch: jest.fn(),
  updateMatch: jest.fn(),
}));

const mockPrisma = prisma as jest.Mocked<typeof prisma>;

describe('GET /api/matches/[id]', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('deve retornar 401 sem token', async () => {
    const response = await GET(buildMatchRequest(), baseMatchParams);
    expect(response.status).toBe(401);
    const data = await response.json();
    expect(data.error).toBe('FORBIDDEN');
  });

  it('deve retornar 401 com token inválido', async () => {
    const req = buildAuthRequest('invalid-token');
    const response = await GET(req, baseMatchParams);
    expect(response.status).toBe(401);
  });

  it('deve retornar 404 para partida inexistente', async () => {
    const token = await createToken('user1', 'ANNOTATOR');
    mockPrisma.match.findFirst.mockResolvedValue(null);
    const response = await GET(buildAuthRequest(token), baseMatchParams);
    expect(response.status).toBe(404);
    const data = await response.json();
    expect(data.error).toBe('MATCH_NOT_FOUND');
  });

  it('deve retornar 403 se usuário não tem acesso à partida', async () => {
    const token = await createToken('user1', 'ANNOTATOR');
    mockPrisma.match.findFirst.mockResolvedValue(buildFullMatchFixture() as any);
    const response = await GET(buildAuthRequest(token), baseMatchParams);
    expect(response.status).toBe(403);
    const data = await response.json();
    expect(data.error).toBe('FORBIDDEN');
  });

  it('deve retornar partida se usuário é player1', async () => {
    const token = await createToken('user1', 'ANNOTATOR');
    mockPrisma.match.findFirst.mockResolvedValue(
      buildFullMatchFixture({
        player1Id: 'user1',
        player2Id: 'user2',
        createdByUserId: 'user1',
        visibility: 'PUBLIC',
        player1: { id: 'user2', name: 'Player 1' },
        player2: { id: 'user2', name: 'Player 2' },
      }) as any,
    );
    const response = await GET(buildAuthRequest(token), baseMatchParams);
    expect(response.status).toBe(200);
    const data = await response.json();
    expect(data.id).toBe('test-id');
  });

  it('deve bloquear (403) usuário player2 tentando ler anotação privada de outro anotador', async () => {
    const token = await createToken('user2', 'ANNOTATOR');
    mockPrisma.match.findFirst.mockResolvedValue(
      buildMinimalMatchFixture({
        player1Id: 'user1',
        player2Id: 'user2',
        createdByUserId: 'user1',
        player1: { id: 'user1', name: 'Player 1' },
        player2: { id: 'user2', name: 'Player 2' },
      }) as any,
    );
    const response = await GET(buildAuthRequest(token), baseMatchParams);
    expect(response.status).toBe(403);
  });

  it('deve retornar partida se usuário é o criador', async () => {
    const token = await createToken('user1', 'ANNOTATOR');
    mockPrisma.match.findFirst.mockResolvedValue(buildMinimalMatchFixture() as any);
    const response = await GET(buildAuthRequest(token), baseMatchParams);
    expect(response.status).toBe(200);
  });
});
