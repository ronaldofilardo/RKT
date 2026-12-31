import { resolveFamilyPlayerIdsForUser } from '../family-group.logic';

const mockGuardianLinkFindMany = jest.fn();
const mockPlayerFindMany = jest.fn();
const mockPlayerFindFirst = jest.fn();
const mockFindFamilyHolder = jest.fn();

jest.mock('@/lib/prisma', () => ({
  prisma: {
    guardianLink: { findMany: (...a: unknown[]) => mockGuardianLinkFindMany(...a) },
    player: {
      findMany: (...a: unknown[]) => mockPlayerFindMany(...a),
      findFirst: (...a: unknown[]) => mockPlayerFindFirst(...a),
    },
  },
}));

jest.mock('../athlete-guardian-billing-quota.logic', () => ({
  findFamilyHolderUserId: (...a: unknown[]) => mockFindFamilyHolder(...a),
}));

const NOW = new Date('2026-12-30T12:00:00.000Z');

describe('resolveFamilyPlayerIdsForUser', () => {
  beforeEach(() => { jest.clearAllMocks(); });

  it('para titular (RESPONSAVEL) retorna menores ativos + FAMILY_ADULT + próprio Player', async () => {
    mockGuardianLinkFindMany.mockResolvedValue([
      { confirmedAt: new Date('2026-01-01'), revokedAt: null, player: { id: 'p-minor', birthDate: new Date('2014-05-01') } },
    ]);
    mockPlayerFindMany.mockResolvedValue([{ id: 'p-spouse' }]);
    mockPlayerFindFirst.mockResolvedValue({ id: 'p-holder' });

    const ids = await resolveFamilyPlayerIdsForUser({ userId: 'u-holder', activeArea: 'RESPONSAVEL', now: NOW });
    expect(ids).toEqual(['p-minor', 'p-spouse', 'p-holder']);
  });

  it('para dependente (ATLETA) resolve o titular e retorna todo o grupo familiar', async () => {
    mockFindFamilyHolder.mockResolvedValue('u-holder');
    mockGuardianLinkFindMany.mockResolvedValue([
      { confirmedAt: new Date('2026-01-01'), revokedAt: null, player: { id: 'p-minor', birthDate: new Date('2014-05-01') } },
    ]);
    mockPlayerFindMany.mockResolvedValue([{ id: 'p-spouse' }]);
    mockPlayerFindFirst.mockResolvedValue({ id: 'p-holder' });

    const ids = await resolveFamilyPlayerIdsForUser({ userId: 'u-spouse', athletePlayerId: 'p-spouse', activeArea: 'ATLETA', now: NOW });
    expect(mockFindFamilyHolder).toHaveBeenCalledWith('p-spouse');
    expect(ids).toEqual(['p-minor', 'p-spouse', 'p-holder']);
  });

  it('para atleta independente sem família retorna []', async () => {
    mockFindFamilyHolder.mockResolvedValue(null);
    const ids = await resolveFamilyPlayerIdsForUser({ userId: 'u-solo', athletePlayerId: 'p-solo', activeArea: 'ATLETA', now: NOW });
    expect(ids).toEqual([]);
  });
});
