import { NextRequest } from 'next/server';

jest.mock('@/lib/session-version.logic', () => ({ isSessionCurrent: jest.fn().mockResolvedValue(true), invalidateSessionCache: jest.fn() }));
jest.mock('@/services/playerService', () => ({
  getPlayerById: jest.fn(),
  updatePlayer: jest.fn(),
  deletePlayer: jest.fn(),
  countPlayerActiveMatches: jest.fn(),
}));

jest.mock('@/services/accessService', () => ({
  getActor: jest.fn(),
}));

import { GET, PUT, PATCH, DELETE } from '@/app/api/players/[id]/route';
import { getPlayerById, updatePlayer, deletePlayer, countPlayerActiveMatches } from '@/services/playerService';
import { getActor } from '@/services/accessService';
import { makeAuthHeadersSync } from '@/test-helpers/auth';

const mockGetPlayer = getPlayerById as jest.MockedFunction<typeof getPlayerById>;
const mockUpdatePlayer = updatePlayer as jest.MockedFunction<typeof updatePlayer>;
const mockDeletePlayer = deletePlayer as jest.MockedFunction<typeof deletePlayer>;
const mockCountPlayerActiveMatches = countPlayerActiveMatches as jest.MockedFunction<typeof countPlayerActiveMatches>;
const mockGetActor = getActor as jest.MockedFunction<typeof getActor>;

const PLAYER_ID = 'player-123';

const ANNOTATOR = makeAuthHeadersSync(PLAYER_ID, 'ANNOTATOR');
const OTHER_ANNOTATOR = makeAuthHeadersSync('other-user', 'ANNOTATOR');
const ADMIN = makeAuthHeadersSync('admin-1', 'ADMIN');
const ANNOTATOR_2 = makeAuthHeadersSync('user-2', 'ANNOTATOR');

function getReq(headers: Record<string, string> = {}) {
  return new NextRequest(`http://localhost:3000/api/players/${PLAYER_ID}`, {
    method: 'GET',
    headers: { ...ANNOTATOR_2, ...headers },
  });
}

function putReq(body: unknown, headers: Record<string, string> = {}) {
  return new NextRequest(`http://localhost:3000/api/players/${PLAYER_ID}`, {
    method: 'PUT',
    body: JSON.stringify(body),
    headers: { 'Content-Type': 'application/json', ...ANNOTATOR, ...headers },
  });
}

function deleteReq(headers: Record<string, string> = {}) {
  return new NextRequest(`http://localhost:3000/api/players/${PLAYER_ID}`, {
    method: 'DELETE',
    headers: { ...ANNOTATOR, ...headers },
  });
}

describe('GET /api/players/[id]', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockGetActor.mockResolvedValue({
      userId: PLAYER_ID,
      isActive: true,
      canOperate: true,
      memberships: [],
      athletePlayerId: null,
      athleteCtIds: [],
      guardianOfPlayerIds: [],
      followedPlayerIds: [],
    });
  });

  it('deve retornar 200 com dados do atleta', async () => {
    mockGetPlayer.mockResolvedValue({ id: PLAYER_ID, name: 'João', userId: PLAYER_ID } as any);

    const res = await GET(getReq(), {
      params: Promise.resolve({ id: PLAYER_ID }),
    });
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(body.id).toBe(PLAYER_ID);
    expect(mockGetPlayer).toHaveBeenCalledWith(PLAYER_ID);
  });

  it('deve retornar 404 quando atleta não existe', async () => {
    mockGetPlayer.mockResolvedValue(null);

    const res = await GET(getReq(), {
      params: Promise.resolve({ id: 'missing' }),
    });
    const body = await res.json();

    expect(res.status).toBe(404);
    expect(body.error).toBe('NOT_FOUND');
  });

  it('deve retornar 500 em erro inesperado', async () => {
    mockGetPlayer.mockRejectedValue(new Error('boom'));

    const res = await GET(getReq(), {
      params: Promise.resolve({ id: PLAYER_ID }),
    });

    expect(res.status).toBe(500);
    const body = await res.json();
    expect(body.error).toBe('INTERNAL_ERROR');
  });
});

describe('PUT /api/players/[id]', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockGetPlayer.mockResolvedValue({ id: PLAYER_ID, name: 'João' } as any);
    mockUpdatePlayer.mockImplementation(async (_id, data) => ({ id: PLAYER_ID, ...data } as any));
  });

  it('deve retornar 403 quando outro atleta tenta atualizar perfil de terceiro', async () => {
    const res = await PUT(putReq({ name: 'Hacker' }, OTHER_ANNOTATOR), {
      params: Promise.resolve({ id: PLAYER_ID }),
    });
    expect(res.status).toBe(403);
    const body = await res.json();
    expect(body.error).toBe('FORBIDDEN');
    expect(mockUpdatePlayer).not.toHaveBeenCalled();
  });

  it('deve permitir ADMIN atualizar perfil de qualquer atleta', async () => {
    const res = await PUT(putReq({ name: 'Admin Edit' }, ADMIN), {
      params: Promise.resolve({ id: PLAYER_ID }),
    });
    expect(res.status).toBe(200);
    expect(mockUpdatePlayer).toHaveBeenCalled();
  });

  it('deve retornar 403 quando TREINADOR tenta atualizar atleta do clube', async () => {
    mockGetPlayer.mockResolvedValue({ id: PLAYER_ID, name: 'João', clubId: 'club-1', club: 'Clube Central' } as any);
    const COACH = makeAuthHeadersSync('coach-user', 'ANNOTATOR', { 'x-active-area': 'TREINADOR_CLUBE' });
    const res = await PUT(putReq({ name: 'Coach Edit' }, COACH), {
      params: Promise.resolve({ id: PLAYER_ID }),
    });
    expect(res.status).toBe(403);
    const body = await res.json();
    expect(body.error).toBe('FORBIDDEN');
    expect(body.message).toContain('Treinadores de clube não têm permissão para editar atletas do clube');
    expect(mockUpdatePlayer).not.toHaveBeenCalled();
  });

  it('deve atualizar nome válido', async () => {
    const res = await PUT(putReq({ name: 'João Silva' }), {
      params: Promise.resolve({ id: PLAYER_ID }),
    });
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(body.name).toBe('João Silva');
    expect(mockUpdatePlayer).toHaveBeenCalledWith(
      PLAYER_ID,
      expect.objectContaining({ name: 'João Silva' }),
    );
  });

  it('deve gravar CPF no Player quando o atleta não tem conta de acesso', async () => {
    const res = await PUT(putReq({ cpf: '529.982.247-25' }), {
      params: Promise.resolve({ id: PLAYER_ID }),
    });

    expect(res.status).toBe(200);
    expect(mockUpdatePlayer).toHaveBeenCalledWith(
      PLAYER_ID,
      expect.objectContaining({ cpf: '52998224725', cpfLast2: '25', cpfHash: expect.any(String) }),
    );
  });

  it('deve retornar 400 com CPF incompleto', async () => {
    const res = await PUT(putReq({ cpf: '123' }), {
      params: Promise.resolve({ id: PLAYER_ID }),
    });

    expect(res.status).toBe(400);
    expect(mockUpdatePlayer).not.toHaveBeenCalled();
  });

  it('deve retornar 400 com nome curto', async () => {
    const res = await PUT(putReq({ name: 'A' }), {
      params: Promise.resolve({ id: PLAYER_ID }),
    });

    expect(res.status).toBe(400);
    const body = await res.json();
    expect(body.error).toBe('VALIDATION_ERROR');
    expect(mockUpdatePlayer).not.toHaveBeenCalled();
  });

  it('deve retornar 400 com nome não-string', async () => {
    const res = await PUT(putReq({ name: 123 }), {
      params: Promise.resolve({ id: PLAYER_ID }),
    });

    expect(res.status).toBe(400);
  });

  it('deve retornar 400 com gender inválido', async () => {
    const res = await PUT(putReq({ gender: 'OTHER' }), {
      params: Promise.resolve({ id: PLAYER_ID }),
    });

    expect(res.status).toBe(400);
    expect((await res.json()).error).toBe('VALIDATION_ERROR');
  });

  it('deve aceitar gender null sem validar enum', async () => {
    const res = await PUT(putReq({ gender: null }), {
      params: Promise.resolve({ id: PLAYER_ID }),
    });

    expect(res.status).toBe(200);
  });

  it('deve retornar 400 com dominance inválida', async () => {
    const res = await PUT(putReq({ dominance: 'CENTER' }), {
      params: Promise.resolve({ id: PLAYER_ID }),
    });

    expect(res.status).toBe(400);
  });

  it('deve retornar 400 com backhand inválido', async () => {
    const res = await PUT(putReq({ backhand: 'THREE_HANDED' }), {
      params: Promise.resolve({ id: PLAYER_ID }),
    });

    expect(res.status).toBe(400);
  });

  it('deve calcular idade a partir de birthDate', async () => {
    const currentYear = new Date().getFullYear();
    const res = await PUT(putReq({ birthDate: `${currentYear - 25}-06-15` }), {
      params: Promise.resolve({ id: PLAYER_ID }),
    });

    expect(res.status).toBe(200);
    const callArgs = mockUpdatePlayer.mock.calls[0][1] as Record<string, unknown>;
    expect(typeof callArgs.age).toBe('number');
    expect(callArgs.age).toBeGreaterThanOrEqual(24);
    expect(callArgs.age).toBeLessThanOrEqual(26);
    expect(callArgs.birthDate).toBeInstanceOf(Date);
  });

  it('deve aceitar birthDate null sem calcular idade', async () => {
    const res = await PUT(putReq({ birthDate: null }), {
      params: Promise.resolve({ id: PLAYER_ID }),
    });

    expect(res.status).toBe(200);
    const callArgs = mockUpdatePlayer.mock.calls[0][1] as Record<string, unknown>;
    expect(callArgs.age).toBeUndefined();
    expect(callArgs.birthDate).toBeUndefined();
  });

  it('deve retornar 400 com birthDate inválida', async () => {
    const res = await PUT(putReq({ birthDate: 'not-a-date' }), {
      params: Promise.resolve({ id: PLAYER_ID }),
    });

    expect(res.status).toBe(400);
    expect((await res.json()).message).toMatch(/inválida/);
  });

  it('deve retornar 400 com rankings sendo array', async () => {
    const res = await PUT(putReq({ rankings: [] }), {
      params: Promise.resolve({ id: PLAYER_ID }),
    });

    expect(res.status).toBe(400);
  });

  it('deve retornar 400 com ranking type inválido', async () => {
    const res = await PUT(putReq({ rankings: { INVALID: { position: 1 } } }), {
      params: Promise.resolve({ id: PLAYER_ID }),
    });

    expect(res.status).toBe(400);
  });

  it('deve retornar 400 com position <= 0', async () => {
    const res = await PUT(putReq({ rankings: { CBT: { position: 0 } } }), {
      params: Promise.resolve({ id: PLAYER_ID }),
    });

    expect(res.status).toBe(400);
  });

  it('deve retornar 400 com ranking que não é objeto', async () => {
    const res = await PUT(putReq({ rankings: { CBT: 'top' } }), {
      params: Promise.resolve({ id: PLAYER_ID }),
    });

    expect(res.status).toBe(400);
  });

  it('deve aceitar rankings vazio {} para limpar rankings do atleta', async () => {
    const res = await PUT(putReq({ rankings: {} }), {
      params: Promise.resolve({ id: PLAYER_ID }),
    });

    expect(res.status).toBe(200);
    expect(mockUpdatePlayer).toHaveBeenCalledWith(
      PLAYER_ID,
      expect.objectContaining({ rankings: {} }),
    );
  });

  it('deve retornar 404 quando atleta não existe', async () => {
    mockGetPlayer.mockResolvedValue(null);
    const res = await PUT(putReq({ name: 'João' }), {
      params: Promise.resolve({ id: 'missing' }),
    });

    expect(res.status).toBe(404);
  });

  it('deve retornar 500 em erro inesperado', async () => {
    mockUpdatePlayer.mockRejectedValue(new Error('db down'));

    const res = await PUT(putReq({ name: 'João' }), {
      params: Promise.resolve({ id: PLAYER_ID }),
    });

    expect(res.status).toBe(500);
  });

  it('deve chamar com headers de auth (não bloqueia, mas exercita o path)', async () => {
    const headers = makeAuthHeadersSync(PLAYER_ID, 'ANNOTATOR');
    const res = await PUT(putReq({ name: 'João' }, headers), {
      params: Promise.resolve({ id: PLAYER_ID }),
    });
    expect(res.status).toBe(200);
  });
});

describe('DELETE /api/players/[id]', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockGetPlayer.mockResolvedValue({ id: PLAYER_ID, name: 'João', createdByUserId: PLAYER_ID } as any);
    mockCountPlayerActiveMatches.mockResolvedValue([]);
    mockDeletePlayer.mockResolvedValue({ id: PLAYER_ID, name: 'João' } as any);
  });

  it('deve retornar 403 quando outro atleta tenta excluir perfil de terceiro', async () => {
    const res = await DELETE(deleteReq(OTHER_ANNOTATOR), {
      params: Promise.resolve({ id: PLAYER_ID }),
    });
    expect(res.status).toBe(403);
    const body = await res.json();
    expect(body.error).toBe('FORBIDDEN');
    expect(mockDeletePlayer).not.toHaveBeenCalled();
  });

  it('deve permitir ADMIN excluir perfil de qualquer atleta', async () => {
    const res = await DELETE(deleteReq(ADMIN), {
      params: Promise.resolve({ id: PLAYER_ID }),
    });
    expect(res.status).toBe(200);
    expect(mockDeletePlayer).toHaveBeenCalledWith(PLAYER_ID);
  });

  it('deve excluir atleta sem partidas ativas', async () => {
    const res = await DELETE(deleteReq(), {
      params: Promise.resolve({ id: PLAYER_ID }),
    });
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(body.deleted).toBe(true);
    expect(mockDeletePlayer).toHaveBeenCalledWith(PLAYER_ID);
  });

  it('deve retornar 404 quando atleta não existe', async () => {
    mockGetPlayer.mockResolvedValue(null);

    const res = await DELETE(deleteReq(), {
      params: Promise.resolve({ id: 'missing' }),
    });

    expect(res.status).toBe(404);
    expect(mockDeletePlayer).not.toHaveBeenCalled();
  });

  it('deve retornar 409 e não excluir quando há partidas em andamento', async () => {
    mockCountPlayerActiveMatches.mockResolvedValue([{ state: 'IN_PROGRESS', count: 2 }]);

    const res = await DELETE(deleteReq(), {
      params: Promise.resolve({ id: PLAYER_ID }),
    });
    const body = await res.json();

    expect(res.status).toBe(409);
    expect(body.error).toBe('PLAYER_HAS_MATCHES');
    expect(mockDeletePlayer).not.toHaveBeenCalled();
  });

  it('deve retornar 409 quando há partidas finalizadas', async () => {
    mockCountPlayerActiveMatches.mockResolvedValue([{ state: 'FINISHED', count: 1 }]);

    const res = await DELETE(deleteReq(), {
      params: Promise.resolve({ id: PLAYER_ID }),
    });

    expect(res.status).toBe(409);
    expect(mockDeletePlayer).not.toHaveBeenCalled();
  });

  it('deve retornar 500 em erro inesperado', async () => {
    mockDeletePlayer.mockRejectedValue(new Error('db down'));

    const res = await DELETE(deleteReq(), {
      params: Promise.resolve({ id: PLAYER_ID }),
    });

    expect(res.status).toBe(500);
  });
});

describe('PATCH /api/players/[id]', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockGetPlayer.mockResolvedValue({ id: PLAYER_ID, name: 'João', createdByUserId: PLAYER_ID } as any);
  });

  it('deve retornar 403 quando outro usuário tenta alterar atleta de terceiro', async () => {
    const req = new NextRequest(`http://localhost:3000/api/players/${PLAYER_ID}`, {
      method: 'PATCH',
      body: JSON.stringify({ name: 'Hack' }),
      headers: { 'Content-Type': 'application/json', ...OTHER_ANNOTATOR },
    });
    const res = await PATCH(req, { params: Promise.resolve({ id: PLAYER_ID }) });
    expect(res.status).toBe(403);
  });

  it('deve retornar 404 quando atleta não existe', async () => {
    mockGetPlayer.mockResolvedValue(null);
    const req = new NextRequest(`http://localhost:3000/api/players/${PLAYER_ID}`, {
      method: 'PATCH',
      body: JSON.stringify({ name: 'Novo' }),
      headers: { 'Content-Type': 'application/json', ...ANNOTATOR },
    });
    const res = await PATCH(req, { params: Promise.resolve({ id: PLAYER_ID }) });
    expect(res.status).toBe(404);
  });
});