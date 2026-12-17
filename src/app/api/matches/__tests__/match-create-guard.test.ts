jest.mock('@/services/accessService', () => ({
  getActor: jest.fn(),
}));

import { getActor } from '@/services/accessService';
import { assertCanCreateMatch } from '../match-create-guard.logic';

const mockGetActor = getActor as jest.Mock;

describe('assertCanCreateMatch (Req 2)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('bloqueia atleta de clube na área ATLETA ao criar partida nova (sem sourceMatchId)', async () => {
    mockGetActor.mockResolvedValue({
      userId: 'u-1',
      isActive: true,
      canOperate: true,
      memberships: [],
      athletePlayerId: 'p-1',
      athleteCtIds: ['ct-1'],
      guardianOfPlayerIds: [],
      followedPlayerIds: [],
    });

    await expect(
      assertCanCreateMatch({ id: 'u-1', role: 'ANNOTATOR', activeArea: 'ATLETA' }, {}),
    ).rejects.toMatchObject({
      code: 'CLUB_ATHLETE_CANNOT_CREATE_MATCH',
      status: 403,
    });
  });

  it('permite atleta de clube na área ATLETA quando sourceMatchId está presente (Decisão 2.B)', async () => {
    await expect(
      assertCanCreateMatch(
        { id: 'u-1', role: 'ANNOTATOR', activeArea: 'ATLETA' },
        { sourceMatchId: 'tpl-1' },
      ),
    ).resolves.toBeUndefined();
    expect(mockGetActor).not.toHaveBeenCalled();
  });

  it('permite atleta avulso (athleteCtIds vazio) na área ATLETA', async () => {
    mockGetActor.mockResolvedValue({
      userId: 'u-2',
      isActive: true,
      canOperate: true,
      memberships: [],
      athletePlayerId: 'p-2',
      athleteCtIds: [],
      guardianOfPlayerIds: [],
      followedPlayerIds: [],
    });

    await expect(
      assertCanCreateMatch({ id: 'u-2', role: 'ANNOTATOR', activeArea: 'ATLETA' }, {}),
    ).resolves.toBeUndefined();
  });

  it('permite usuário atleta de clube quando atua na área TREINADOR_CLUBE (Decisão 1.A)', async () => {
    mockGetActor.mockResolvedValue({
      userId: 'u-3',
      isActive: true,
      canOperate: true,
      memberships: [{ kind: 'TREINADOR', ctId: 'ct-1', status: 'ACTIVE', preset: null }],
      athletePlayerId: 'p-3',
      athleteCtIds: ['ct-1'],
      guardianOfPlayerIds: [],
      followedPlayerIds: [],
    });

    await expect(
      assertCanCreateMatch({ id: 'u-3', role: 'ANNOTATOR', activeArea: 'TREINADOR_CLUBE' }, {}),
    ).resolves.toBeUndefined();
  });
});
