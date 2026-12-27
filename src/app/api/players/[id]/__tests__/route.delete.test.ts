jest.mock('@/lib/session-version.logic', () => ({ isSessionCurrent: jest.fn().mockResolvedValue(true), invalidateSessionCache: jest.fn() }));
jest.mock('@/services/playerService', () => ({
  getPlayerById: jest.fn(),
  updatePlayer: jest.fn(),
  deletePlayer: jest.fn(),
  countPlayerActiveMatches: jest.fn(),
}));
jest.mock('@/services/accessService', () => ({ getActor: jest.fn() }));

import { DELETE } from '@/app/api/players/[id]/route';
import { countPlayerActiveMatches, deletePlayer, getPlayerById } from '@/services/playerService';
import { ADMIN, OTHER_ANNOTATOR, PLAYER_ID, deleteReq, playerParams } from './playerRouteTestKit';

const mockGetPlayer = getPlayerById as jest.MockedFunction<typeof getPlayerById>;
const mockDeletePlayer = deletePlayer as jest.MockedFunction<typeof deletePlayer>;
const mockCountPlayerActiveMatches = countPlayerActiveMatches as jest.MockedFunction<typeof countPlayerActiveMatches>;

describe('DELETE /api/players/[id]', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockGetPlayer.mockResolvedValue({ id: PLAYER_ID, name: 'João', createdByUserId: PLAYER_ID } as any);
    mockCountPlayerActiveMatches.mockResolvedValue([]);
    mockDeletePlayer.mockResolvedValue({ id: PLAYER_ID, name: 'João' } as any);
  });

  it('deve retornar 403 quando outro atleta tenta excluir perfil de terceiro', async () => {
    const res = await DELETE(deleteReq(OTHER_ANNOTATOR), playerParams());
    expect(res.status).toBe(403);
    const body = await res.json();
    expect(body.error).toBe('FORBIDDEN');
    expect(mockDeletePlayer).not.toHaveBeenCalled();
  });

  it('deve permitir ADMIN excluir perfil de qualquer atleta', async () => {
    const res = await DELETE(deleteReq(ADMIN), playerParams());
    expect(res.status).toBe(200);
    expect(mockDeletePlayer).toHaveBeenCalledWith(PLAYER_ID);
  });

  it('deve excluir atleta sem partidas ativas', async () => {
    const res = await DELETE(deleteReq(), playerParams());
    const body = await res.json();
    expect(res.status).toBe(200);
    expect(body.deleted).toBe(true);
    expect(mockDeletePlayer).toHaveBeenCalledWith(PLAYER_ID);
  });

  it('deve retornar 404 quando atleta não existe', async () => {
    mockGetPlayer.mockResolvedValue(null);
    const res = await DELETE(deleteReq(), playerParams('missing'));
    expect(res.status).toBe(404);
    expect(mockDeletePlayer).not.toHaveBeenCalled();
  });

  it('deve retornar 409 e não excluir quando há partidas em andamento', async () => {
    mockCountPlayerActiveMatches.mockResolvedValue([{ state: 'IN_PROGRESS', count: 2 }]);
    const res = await DELETE(deleteReq(), playerParams());
    const body = await res.json();
    expect(res.status).toBe(409);
    expect(body.error).toBe('PLAYER_HAS_MATCHES');
    expect(mockDeletePlayer).not.toHaveBeenCalled();
  });

  it('deve retornar 409 quando há partidas finalizadas', async () => {
    mockCountPlayerActiveMatches.mockResolvedValue([{ state: 'FINISHED', count: 1 }]);
    const res = await DELETE(deleteReq(), playerParams());
    expect(res.status).toBe(409);
    expect(mockDeletePlayer).not.toHaveBeenCalled();
  });

  it('deve retornar 500 em erro inesperado', async () => {
    mockDeletePlayer.mockRejectedValue(new Error('db down'));
    const res = await DELETE(deleteReq(), playerParams());
    expect(res.status).toBe(500);
  });
});
