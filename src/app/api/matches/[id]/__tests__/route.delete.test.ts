import { DELETE } from '@/app/api/matches/[id]/route';
import { prisma } from '@/lib/prisma';
import { createToken } from '@tests/helpers/auth';
import { baseMatchParams, buildAuthRequest, buildMatchRequest } from './routeTestKit';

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
const { deleteMatch } = require('@/services/matchService');

describe('DELETE /api/matches/[id]', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    deleteMatch.mockReset();
  });

  it('deve retornar 401 sem token', async () => {
    const req = buildMatchRequest(undefined, { method: 'DELETE' });
    const response = await DELETE(req, baseMatchParams);
    expect(response.status).toBe(401);
  });

  it('deve retornar 401 com token inválido', async () => {
    const req = buildAuthRequest('invalid-token', undefined, 'DELETE');
    const response = await DELETE(req, baseMatchParams);
    expect(response.status).toBe(401);
  });

  it('deve retornar 404 para partida inexistente', async () => {
    const token = await createToken('user1', 'ANNOTATOR');
    mockPrisma.match.findFirst.mockResolvedValue(null);
    const req = buildAuthRequest(
      token,
      'http://localhost:3000/api/matches/test-id?type=soft',
      'DELETE',
    );
    const response = await DELETE(req, baseMatchParams);
    expect(response.status).toBe(404);
  });

  it('deve retornar 403 se usuário não é o criador', async () => {
    const token = await createToken('user1', 'ANNOTATOR');
    mockPrisma.match.findFirst.mockResolvedValue({
      id: 'test-id',
      createdByUserId: 'user2',
    } as any);
    const req = buildAuthRequest(
      token,
      'http://localhost:3000/api/matches/test-id?type=soft',
      'DELETE',
    );
    const response = await DELETE(req, baseMatchParams);
    expect(response.status).toBe(403);
    const data = await response.json();
    expect(data.error).toBe('FORBIDDEN');
    expect(data.message).toContain('Apenas o anotador criador');
  });

  it('deve permitir soft delete se usuário é o criador', async () => {
    const token = await createToken('user1', 'ANNOTATOR');
    mockPrisma.match.findFirst.mockResolvedValue({
      id: 'test-id',
      createdByUserId: 'user1',
    } as any);
    deleteMatch.mockResolvedValue({ success: true, type: 'soft' });
    const req = buildAuthRequest(
      token,
      'http://localhost:3000/api/matches/test-id?type=soft',
      'DELETE',
    );
    const response = await DELETE(req, baseMatchParams);
    expect(response.status).toBe(200);
    expect(deleteMatch).toHaveBeenCalledWith(
      'test-id',
      expect.objectContaining({ type: 'soft', deletedBy: 'user1' }),
    );
  });

  it('deve retornar 403 para ADMIN em DELETE (bloqueado de acessar partidas)', async () => {
    const token = await createToken('admin1', 'ADMIN');
    deleteMatch.mockResolvedValue({ success: true, type: 'soft' });
    const req = buildAuthRequest(
      token,
      'http://localhost:3000/api/matches/test-id?type=soft',
      'DELETE',
    );
    const response = await DELETE(req, baseMatchParams);
    expect(response.status).toBe(403);
    expect(deleteMatch).not.toHaveBeenCalled();
  });

  it('deve validar parâmetro type', async () => {
    const token = await createToken('user1', 'ANNOTATOR');
    mockPrisma.match.findFirst.mockResolvedValue({
      id: 'test-id',
      createdByUserId: 'user1',
    } as any);
    const req = buildAuthRequest(
      token,
      'http://localhost:3000/api/matches/test-id?type=invalid',
      'DELETE',
    );
    const response = await DELETE(req, baseMatchParams);
    expect(response.status).toBe(400);
  });
});
