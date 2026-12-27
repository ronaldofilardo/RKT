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
import { PLAYER_ID, playerParams, putReq } from './playerRouteTestKit';

const mockGetPlayer = getPlayerById as jest.MockedFunction<typeof getPlayerById>;
const mockUpdatePlayer = updatePlayer as jest.MockedFunction<typeof updatePlayer>;

describe('PUT /api/players/[id] — validações e erros', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockGetPlayer.mockResolvedValue({ id: PLAYER_ID, name: 'João' } as any);
    mockUpdatePlayer.mockImplementation(async (_id, data) => ({ id: PLAYER_ID, ...data } as any));
  });

  it('deve retornar 400 com nome curto', async () => {
    const res = await PUT(putReq({ name: 'A' }), playerParams());
    expect(res.status).toBe(400);
    expect((await res.json()).error).toBe('VALIDATION_ERROR');
    expect(mockUpdatePlayer).not.toHaveBeenCalled();
  });

  it('deve retornar 400 com nome não-string', async () => {
    const res = await PUT(putReq({ name: 123 }), playerParams());
    expect(res.status).toBe(400);
  });

  it('deve retornar 400 com gender inválido', async () => {
    const res = await PUT(putReq({ gender: 'OTHER' }), playerParams());
    expect(res.status).toBe(400);
    expect((await res.json()).error).toBe('VALIDATION_ERROR');
  });

  it('deve aceitar gender null sem validar enum', async () => {
    const res = await PUT(putReq({ gender: null }), playerParams());
    expect(res.status).toBe(200);
  });

  it('deve retornar 400 com dominance inválida', async () => {
    const res = await PUT(putReq({ dominance: 'CENTER' }), playerParams());
    expect(res.status).toBe(400);
  });

  it('deve retornar 400 com backhand inválido', async () => {
    const res = await PUT(putReq({ backhand: 'THREE_HANDED' }), playerParams());
    expect(res.status).toBe(400);
  });

  it('deve retornar 400 com rankings sendo array', async () => {
    const res = await PUT(putReq({ rankings: [] }), playerParams());
    expect(res.status).toBe(400);
  });

  it('deve retornar 400 com ranking type inválido', async () => {
    const res = await PUT(putReq({ rankings: { INVALID: { position: 1 } } }), playerParams());
    expect(res.status).toBe(400);
  });

  it('deve retornar 400 com position <= 0', async () => {
    const res = await PUT(putReq({ rankings: { CBT: { position: 0 } } }), playerParams());
    expect(res.status).toBe(400);
  });

  it('deve retornar 400 com ranking que não é objeto', async () => {
    const res = await PUT(putReq({ rankings: { CBT: 'top' } }), playerParams());
    expect(res.status).toBe(400);
  });

  it('deve aceitar rankings vazio {} para limpar rankings do atleta', async () => {
    const res = await PUT(putReq({ rankings: {} }), playerParams());
    expect(res.status).toBe(200);
    expect(mockUpdatePlayer).toHaveBeenCalledWith(PLAYER_ID, expect.objectContaining({ rankings: {} }));
  });

  it('deve retornar 404 quando atleta não existe', async () => {
    mockGetPlayer.mockResolvedValue(null);
    const res = await PUT(putReq({ name: 'João' }), playerParams('missing'));
    expect(res.status).toBe(404);
  });

  it('deve retornar 500 em erro inesperado', async () => {
    mockUpdatePlayer.mockRejectedValue(new Error('db down'));
    const res = await PUT(putReq({ name: 'João' }), playerParams());
    expect(res.status).toBe(500);
  });
});
