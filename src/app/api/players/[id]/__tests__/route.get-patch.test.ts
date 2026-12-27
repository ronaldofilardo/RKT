jest.mock('@/lib/session-version.logic', () => ({ isSessionCurrent: jest.fn().mockResolvedValue(true), invalidateSessionCache: jest.fn() }));
jest.mock('@/services/playerService', () => ({
  getPlayerById: jest.fn(),
  updatePlayer: jest.fn(),
  deletePlayer: jest.fn(),
  countPlayerActiveMatches: jest.fn(),
}));
jest.mock('@/services/accessService', () => ({ getActor: jest.fn() }));

import { GET, PATCH } from '@/app/api/players/[id]/route';
import { getPlayerById } from '@/services/playerService';
import { getActor } from '@/services/accessService';
import {
  ANNOTATOR,
  OTHER_ANNOTATOR,
  PLAYER_ID,
  defaultActor,
  getReq,
  patchReq,
  playerParams,
} from './playerRouteTestKit';

const mockGetPlayer = getPlayerById as jest.MockedFunction<typeof getPlayerById>;
const mockGetActor = getActor as jest.MockedFunction<typeof getActor>;

describe('GET /api/players/[id]', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockGetActor.mockResolvedValue(defaultActor());
  });

  it('deve retornar 200 com dados do atleta', async () => {
    mockGetPlayer.mockResolvedValue({ id: PLAYER_ID, name: 'João', userId: PLAYER_ID } as any);
    const res = await GET(getReq(), playerParams());
    const body = await res.json();
    expect(res.status).toBe(200);
    expect(body.id).toBe(PLAYER_ID);
    expect(mockGetPlayer).toHaveBeenCalledWith(PLAYER_ID);
  });

  it('deve retornar 404 quando atleta não existe', async () => {
    mockGetPlayer.mockResolvedValue(null);
    const res = await GET(getReq(), playerParams('missing'));
    const body = await res.json();
    expect(res.status).toBe(404);
    expect(body.error).toBe('NOT_FOUND');
  });

  it('deve retornar 500 em erro inesperado', async () => {
    mockGetPlayer.mockRejectedValue(new Error('boom'));
    const res = await GET(getReq(), playerParams());
    expect(res.status).toBe(500);
    const body = await res.json();
    expect(body.error).toBe('INTERNAL_ERROR');
  });
});

describe('PATCH /api/players/[id]', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockGetPlayer.mockResolvedValue({ id: PLAYER_ID, name: 'João', createdByUserId: PLAYER_ID } as any);
  });

  it('deve retornar 403 quando outro usuário tenta alterar atleta de terceiro', async () => {
    const res = await PATCH(patchReq({ name: 'Hack' }, OTHER_ANNOTATOR), playerParams());
    expect(res.status).toBe(403);
  });

  it('deve retornar 404 quando atleta não existe', async () => {
    mockGetPlayer.mockResolvedValue(null);
    const res = await PATCH(patchReq({ name: 'Novo' }, ANNOTATOR), playerParams());
    expect(res.status).toBe(404);
  });
});
