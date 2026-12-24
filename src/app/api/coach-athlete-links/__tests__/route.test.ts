const mockWithAccessHandler = jest.fn();
const mockGetProfiles = jest.fn();
const mockLinkFindMany = jest.fn();
const mockLinkFindUnique = jest.fn();
const mockLinkUpsert = jest.fn();
const mockPlayerFindUnique = jest.fn();
const mockAuditCreate = jest.fn();

jest.mock('@/lib/access-handler', () => ({
  withAccessHandler: (...args: unknown[]) => mockWithAccessHandler(...args),
}));
jest.mock('@/core/access', () => ({
  getProfiles: (...args: unknown[]) => mockGetProfiles(...args),
}));
jest.mock('@/lib/prisma', () => ({
  prisma: {
    coachAthleteLink: {
      findMany: (...args: unknown[]) => mockLinkFindMany(...args),
      findUnique: (...args: unknown[]) => mockLinkFindUnique(...args),
      upsert: (...args: unknown[]) => mockLinkUpsert(...args),
    },
    player: { findUnique: (...args: unknown[]) => mockPlayerFindUnique(...args) },
    auditLog: { create: (...args: unknown[]) => mockAuditCreate(...args) },
  },
}));

import { NextRequest } from 'next/server';
import { GET, POST } from '../route';

const USER = { id: 'coach-1' };
const ACTOR = { athletePlayerId: 'p-self', guardianOfPlayerIds: ['p-child'] };

function makePost(body: unknown) {
  return new NextRequest('http://localhost/api/coach-athlete-links', {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

describe('/api/coach-athlete-links', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockWithAccessHandler.mockImplementation((_req, _action, _ct, handler) =>
      handler({ user: USER, actor: ACTOR }),
    );
    mockGetProfiles.mockReturnValue(['TREINADOR']);
  });

  it('GET lista vínculos do treinador e atletas sob tutela', async () => {
    mockLinkFindMany.mockResolvedValueOnce([{ id: 'l-1' }]);
    const res = await GET(new NextRequest('http://localhost/api/coach-athlete-links'));
    const body = await res.json();
    expect(res.status).toBe(200);
    expect(body.items).toEqual([{ id: 'l-1' }]);
  });

  it('POST retorna 403 quando ator não tem perfil TREINADOR', async () => {
    mockGetProfiles.mockReturnValueOnce(['ATLETA']);
    const res = await POST(makePost({ playerId: 'p-2' }));
    expect(res.status).toBe(403);
  });

  it('POST retorna 400 para payload inválido', async () => {
    const res = await POST(makePost({ playerId: '' }));
    expect(res.status).toBe(400);
  });

  it('POST retorna 404 quando atleta não existe ou é o próprio treinador', async () => {
    mockPlayerFindUnique.mockResolvedValueOnce({ id: 'p-2', userId: 'coach-1' });
    const res = await POST(makePost({ playerId: 'p-2' }));
    expect(res.status).toBe(404);
  });

  it('POST retorna 409 quando vínculo PENDING/ACTIVE já existe', async () => {
    mockPlayerFindUnique.mockResolvedValueOnce({ id: 'p-2', userId: 'u-2' });
    mockLinkFindUnique.mockResolvedValueOnce({ status: 'ACTIVE' });
    const res = await POST(makePost({ playerId: 'p-2' }));
    expect(res.status).toBe(409);
  });

  it('POST retorna 201, faz upsert e grava AuditLog', async () => {
    mockPlayerFindUnique.mockResolvedValueOnce({ id: 'p-2', userId: 'u-2' });
    mockLinkFindUnique.mockResolvedValueOnce(null);
    mockLinkUpsert.mockResolvedValueOnce({ id: 'l-new', status: 'PENDING' });
    const res = await POST(makePost({ playerId: 'p-2' }));
    expect(res.status).toBe(201);
    expect(mockAuditCreate).toHaveBeenCalled();
  });
});
