const mockGetUser = jest.fn();
const mockGetActor = jest.fn();
const mockPlayerCtFindMany = jest.fn();
const mockPlayerCtFindUnique = jest.fn();
const mockPlayerCtUpsert = jest.fn();
const mockPlayerFindUnique = jest.fn();

jest.mock('@/lib/auth-credentials.logic', () => ({
  getAccessUserFromRequest: (...args: unknown[]) => mockGetUser(...args),
}));
jest.mock('@/services/accessService', () => ({
  getActor: (...args: unknown[]) => mockGetActor(...args),
}));
jest.mock('@/lib/prisma', () => ({
  prisma: {
    playerCT: {
      findMany: (...args: unknown[]) => mockPlayerCtFindMany(...args),
      findUnique: (...args: unknown[]) => mockPlayerCtFindUnique(...args),
      upsert: (...args: unknown[]) => mockPlayerCtUpsert(...args),
    },
    player: { findUnique: (...args: unknown[]) => mockPlayerFindUnique(...args) },
  },
}));
jest.mock('@/lib/logger', () => ({ logger: { error: jest.fn() } }));

import { NextRequest } from 'next/server';
import { GET, POST } from '../route';

const GESTOR_ACTOR = {
  isActive: true,
  memberships: [{ kind: 'GESTOR', ctId: 'ct-1', status: 'ACTIVE', preset: null }],
};

function callGet(id: string) {
  return GET(new NextRequest(`http://localhost/api/cts/${id}/athletes`), { params: Promise.resolve({ id }) });
}

function callPost(id: string, body: unknown) {
  return POST(new NextRequest(`http://localhost/api/cts/${id}/athletes`, {
    method: 'POST',
    body: JSON.stringify(body),
  }), { params: Promise.resolve({ id }) });
}

describe('/api/cts/[id]/athletes', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockGetUser.mockResolvedValue({ id: 'u-gestor' });
    mockGetActor.mockResolvedValue(GESTOR_ACTOR);
  });

  it('GET retorna 401 sem autenticação', async () => {
    mockGetUser.mockResolvedValueOnce(null);
    expect((await callGet('ct-1')).status).toBe(401);
  });

  it('GET retorna 403 quando ator não gerencia o CT', async () => {
    mockGetActor.mockResolvedValueOnce({ isActive: true, memberships: [] });
    expect((await callGet('ct-1')).status).toBe(403);
  });

  it('GET retorna 200 com vínculos do CT', async () => {
    mockPlayerCtFindMany.mockResolvedValueOnce([{ playerId: 'p-1', ctId: 'ct-1' }]);
    const res = await callGet('ct-1');
    expect(res.status).toBe(200);
    expect((await res.json()).items).toHaveLength(1);
  });

  it('POST retorna 400 para payload inválido', async () => {
    expect((await callPost('ct-1', { playerId: '' })).status).toBe(400);
  });

  it('POST retorna 404 quando atleta não existe', async () => {
    mockPlayerFindUnique.mockResolvedValueOnce(null);
    expect((await callPost('ct-1', { playerId: 'p-missing' })).status).toBe(404);
  });

  it('POST cria vínculo PENDING para gestor vinculando atleta de terceiro', async () => {
    mockPlayerFindUnique.mockResolvedValueOnce({ id: 'p-2', createdByUserId: 'other-user' });
    mockPlayerCtFindUnique.mockResolvedValueOnce(null);
    mockPlayerCtUpsert.mockResolvedValueOnce({ playerId: 'p-2', ctId: 'ct-1', status: 'PENDING' });
    const res = await callPost('ct-1', { playerId: 'p-2' });
    expect(res.status).toBe(201);
    expect(mockPlayerCtUpsert).toHaveBeenCalledWith(expect.objectContaining({
      create: { ctId: 'ct-1', playerId: 'p-2', status: 'PENDING', initiatedBy: 'GESTOR' },
    }));
  });

  it('POST cria vínculo ACTIVE para staff da plataforma', async () => {
    mockGetActor.mockResolvedValueOnce({
      isActive: true,
      memberships: [{ kind: 'PLATAFORMA', status: 'ACTIVE', preset: 'ADMIN', ctId: null }],
    });
    mockPlayerFindUnique.mockResolvedValueOnce({ id: 'p-2', createdByUserId: 'other-user' });
    mockPlayerCtFindUnique.mockResolvedValueOnce(null);
    mockPlayerCtUpsert.mockResolvedValueOnce({ playerId: 'p-2', ctId: 'ct-1', status: 'ACTIVE' });
    const res = await callPost('ct-1', { playerId: 'p-2' });
    expect(res.status).toBe(201);
    expect(mockPlayerCtUpsert).toHaveBeenCalledWith(expect.objectContaining({
      create: { ctId: 'ct-1', playerId: 'p-2', status: 'ACTIVE', initiatedBy: 'GESTOR' },
    }));
  });
});
