jest.mock('@/lib/session-version.logic', () => ({ isSessionCurrent: jest.fn().mockResolvedValue(true), invalidateSessionCache: jest.fn() }));
jest.mock('@/services/playerService', () => ({
  getPlayerById: jest.fn(),
  updatePlayer: jest.fn(),
  deletePlayer: jest.fn(),
  countPlayerActiveMatches: jest.fn(),
}));
jest.mock('@/services/accessService', () => ({ getActor: jest.fn() }));

import { PUT } from '@/app/api/players/[id]/route';
import { getPlayerById, updatePlayer } from '@/services/playerService';
import { makeAuthHeadersSync } from '@/test-helpers/auth';
import { ADMIN, COACH, OTHER_ANNOTATOR, PLAYER_ID, playerParams, putReq } from './playerRouteTestKit';

const mockGetPlayer = getPlayerById as jest.MockedFunction<typeof getPlayerById>;
const mockUpdatePlayer = updatePlayer as jest.MockedFunction<typeof updatePlayer>;

describe('PUT /api/players/[id] — acesso e perfil', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockGetPlayer.mockResolvedValue({ id: PLAYER_ID, name: 'João' } as any);
    mockUpdatePlayer.mockImplementation(async (_id, data) => ({ id: PLAYER_ID, ...data } as any));
  });

  it('deve retornar 403 quando outro atleta tenta atualizar perfil de terceiro', async () => {
    const res = await PUT(putReq({ name: 'Hacker' }, OTHER_ANNOTATOR), playerParams());
    expect(res.status).toBe(403);
    const body = await res.json();
    expect(body.error).toBe('FORBIDDEN');
    expect(mockUpdatePlayer).not.toHaveBeenCalled();
  });

  it('deve permitir ADMIN atualizar perfil de qualquer atleta', async () => {
    const res = await PUT(putReq({ name: 'Admin Edit' }, ADMIN), playerParams());
    expect(res.status).toBe(200);
    expect(mockUpdatePlayer).toHaveBeenCalled();
  });

  it('deve retornar 403 quando TREINADOR tenta atualizar atleta do clube', async () => {
    mockGetPlayer.mockResolvedValue({ id: PLAYER_ID, name: 'João', clubId: 'club-1', club: 'Clube Central' } as any);
    const res = await PUT(putReq({ name: 'Coach Edit' }, COACH), playerParams());
    expect(res.status).toBe(403);
    const body = await res.json();
    expect(body.error).toBe('FORBIDDEN');
    expect(body.message).toContain('Treinadores de clube não têm permissão para editar atletas do clube');
    expect(mockUpdatePlayer).not.toHaveBeenCalled();
  });

  it('deve atualizar nome válido', async () => {
    const res = await PUT(putReq({ name: 'João Silva' }), playerParams());
    const body = await res.json();
    expect(res.status).toBe(200);
    expect(body.name).toBe('João Silva');
    expect(mockUpdatePlayer).toHaveBeenCalledWith(PLAYER_ID, expect.objectContaining({ name: 'João Silva' }));
  });

  it('deve gravar CPF no Player quando o atleta não tem conta de acesso', async () => {
    const res = await PUT(putReq({ cpf: '529.982.247-25' }), playerParams());
    expect(res.status).toBe(200);
    expect(mockUpdatePlayer).toHaveBeenCalledWith(
      PLAYER_ID,
      expect.objectContaining({ cpf: '52998224725', cpfLast2: '25', cpfHash: expect.any(String) }),
    );
  });

  it('deve retornar 400 com CPF incompleto', async () => {
    const res = await PUT(putReq({ cpf: '123' }), playerParams());
    expect(res.status).toBe(400);
    expect(mockUpdatePlayer).not.toHaveBeenCalled();
  });

  it('deve calcular idade a partir de birthDate', async () => {
    const currentYear = new Date().getFullYear();
    const res = await PUT(putReq({ birthDate: `${currentYear - 25}-06-15` }), playerParams());
    expect(res.status).toBe(200);
    const callArgs = mockUpdatePlayer.mock.calls[0][1] as Record<string, unknown>;
    expect(typeof callArgs.age).toBe('number');
    expect(callArgs.age).toBeGreaterThanOrEqual(24);
    expect(callArgs.age).toBeLessThanOrEqual(26);
    expect(callArgs.birthDate).toBeInstanceOf(Date);
  });

  it('deve aceitar birthDate null sem calcular idade', async () => {
    const res = await PUT(putReq({ birthDate: null }), playerParams());
    expect(res.status).toBe(200);
    const callArgs = mockUpdatePlayer.mock.calls[0][1] as Record<string, unknown>;
    expect(callArgs.age).toBeUndefined();
    expect(callArgs.birthDate).toBeUndefined();
  });

  it('deve retornar 400 com birthDate inválida', async () => {
    const res = await PUT(putReq({ birthDate: 'not-a-date' }), playerParams());
    expect(res.status).toBe(400);
    expect((await res.json()).message).toMatch(/inválida/);
  });

  it('deve chamar com headers de auth (não bloqueia, mas exercita o path)', async () => {
    const headers = makeAuthHeadersSync(PLAYER_ID, 'ANNOTATOR');
    const res = await PUT(putReq({ name: 'João' }, headers), playerParams());
    expect(res.status).toBe(200);
  });
});
